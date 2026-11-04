import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { ExchangeRequest } from './exchange-request.entity';
import { CreateExchangeDto } from './dto/create-exchange.dto';
import { ReceiveExchangeDto } from './dto/receive-exchange.dto';
import { Order, OrderItemSnapshot } from '../order/order.entity';
import { OrderStatus, assertStatus } from '../order/order-status';
import { withCustomerSummary } from '../common/customer-summary';
import { CustomerService } from '../customer/customer.service';
import { CouponService } from '../coupon/coupon.service';
import { NotificationService } from '../notification/notification.service';
import { StockService } from '../stock/stock.service';

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

@Injectable()
export class ExchangeService {

  constructor(
    @InjectRepository(ExchangeRequest)
    private exchangeRepository: Repository<ExchangeRequest>,
    private dataSource: DataSource,
    private customerService: CustomerService,
    private couponService: CouponService,
    private notificationService: NotificationService,
    private stockService: StockService,
  ) {}

  //cliente solicita a troca de itens de uma compra
  async request(customerId: number, orderId: number, dto: CreateExchangeDto): Promise<ExchangeRequest> {
    await this.customerService.findOne(customerId);

    return this.dataSource.transaction(async manager => {
      const order = await manager.findOne(Order, { where: { id: orderId, customer: { id: customerId } } });
      if (!order) {
        throw new NotFoundException('Pedido não encontrado');
      }
      
      assertStatus(order, OrderStatus.DELIVERED, 'solicitar troca');

      const previous = await manager.find(ExchangeRequest, { where: { orderId } });
      const items = this.selectItems(order, previous, dto);

      // Troca de toda a compra
      const wholeOrder = previous.length === 0 && order.items.every(orderItem =>
        items.some(item => item.bookId === orderItem.bookId && item.quantity === orderItem.quantity),
      );

      const exchange = await manager.save(manager.create(ExchangeRequest, {
        status: OrderStatus.IN_EXCHANGE,
        wholeOrder,
        items,
        value: round(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)),
        reason: dto.reason ?? null,
        orderId,
        customerId,
      }));

      // troca de toda a compra: a compra fica EM TROCA
      if (wholeOrder) {
        await this.changeOrderStatus(manager, order, OrderStatus.IN_EXCHANGE);
      }
      return exchange;
    });
  }

  // Trocas solicitadas pelo cliente
  async findByCustomer(customerId: number): Promise<ExchangeRequest[]> {
    await this.customerService.findOne(customerId);
    return this.exchangeRepository.find({
      where: { customerId },
      order: { createdAt: 'DESC' },
    });
  }

  
  async findAllForAdmin(status?: OrderStatus) {
    const exchanges = await this.exchangeRepository.find({
      where: status ? { status } : {},
      relations: { customer: true, order: true },
      order: { createdAt: 'DESC' },
    });
    return exchanges.map(exchange => withCustomerSummary(exchange));
  }

  // RF0042 - administrador autoriza a troca: TROCA AUTORIZADA, com notificação ao client
  async authorize(id: number) {
    return this.dataSource.transaction(async manager => {
      const exchange = await this.findForUpdate(manager, id);
      assertStatus(exchange, OrderStatus.IN_EXCHANGE, 'autorizar a troca');

      await this.changeExchangeStatus(manager, exchange, OrderStatus.EXCHANGE_AUTHORIZED);
      if (exchange.wholeOrder) {
        await this.changeOrderStatus(manager, exchange.order, OrderStatus.EXCHANGE_AUTHORIZED);
      }

      await this.notificationService.notify(
        manager, exchange.customerId,
        `Sua troca #${exchange.id} da compra #${exchange.orderId} foi autorizada. ` +
        'Envie os itens para que possamos gerar o seu cupom de troca.',
      );
      return withCustomerSummary({ ...exchange, status: OrderStatus.EXCHANGE_AUTHORIZED });
    });
  }

  // administrador confirma o recebimento dos itens:
  async receive(id: number, dto: ReceiveExchangeDto) {
    return this.dataSource.transaction(async manager => {
      const exchange = await this.findForUpdate(manager, id);
      assertStatus(exchange, OrderStatus.EXCHANGE_AUTHORIZED, 'confirmar o recebimento dos itens');

      //reentrada dos itens trocados no estoque, quando o administrador indicar
      if (dto.returnToStock) {
        await this.stockService.returnToStock(manager, exchange.items);
      }

      //cupom de troca com o valor dos itens, disponível para o cliente
      const coupon = await this.couponService.generateExchangeCoupon(manager, exchange.customerId, exchange.value);
      await this.changeExchangeStatus(manager, exchange, OrderStatus.EXCHANGED, {
        returnToStock: dto.returnToStock,
        generatedCouponCode: coupon.code,
      });
      if (exchange.wholeOrder) {
        await this.changeOrderStatus(manager, exchange.order, OrderStatus.EXCHANGED);
      }

      await this.notificationService.notify(
        manager, exchange.customerId,
        `Recebemos os itens da troca #${exchange.id}. ` +
        `O cupom de troca ${coupon.code} de ${formatBRL(coupon.value)} já está disponível para suas próximas compras.`,
      );
      return withCustomerSummary({
        ...exchange,
        status: OrderStatus.EXCHANGED,
        returnToStock: dto.returnToStock,
        generatedCouponCode: coupon.code,
        generatedCoupon: { code: coupon.code, value: coupon.value },
      });
    });
  }

  // Validar os itens pedidos contra a compra e o que já foi trocado antes
  private selectItems(order: Order, previous: ExchangeRequest[], dto: CreateExchangeDto): OrderItemSnapshot[] {
    const alreadyRequested = new Map<number, number>();
    for (const item of previous.flatMap(exchange => exchange.items)) {
      alreadyRequested.set(item.bookId, (alreadyRequested.get(item.bookId) ?? 0) + item.quantity);
    }

    // Sem itens: troca da compra inteira
    if (!dto.items) {
      if (previous.length > 0) {
        throw new BadRequestException(
          'Esta compra já tem itens em troca; selecione os itens restantes que deseja trocar',
        );
      }
      return order.items.map(item => ({ ...item }));
    }

    const bookIds = dto.items.map(item => item.bookId);
    if (new Set(bookIds).size !== bookIds.length) {
      throw new BadRequestException('O mesmo livro foi informado mais de uma vez');
    }

    return dto.items.map(requested => {
      const orderItem = order.items.find(item => item.bookId === requested.bookId);
      if (!orderItem) {
        throw new BadRequestException(`O livro ${requested.bookId} não faz parte desta compra`);
      }
      const available = orderItem.quantity - (alreadyRequested.get(orderItem.bookId) ?? 0);
      if (requested.quantity > available) {
        throw new BadRequestException(
          `Quantidade para troca de "${orderItem.title}" maior que a disponível (${available})`,
        );
      }
      return { ...orderItem, quantity: requested.quantity };
    });
  }

  private async findForUpdate(manager: EntityManager, id: number): Promise<ExchangeRequest> {
    const exchange = await manager.findOne(ExchangeRequest, {
      where: { id },
      relations: { order: true, customer: true },
    });
    if (!exchange) {
      throw new NotFoundException('Pedido de troca não encontrado');
    }
    return exchange;
  }

  private async changeExchangeStatus(
    manager: EntityManager, exchange: ExchangeRequest, to: OrderStatus, extra: Partial<ExchangeRequest> = {},
  ): Promise<void> {
    const result = await manager.update(
      ExchangeRequest, { id: exchange.id, status: exchange.status }, { status: to, ...extra },
    );
    if (!result.affected) {
      throw new ConflictException('O pedido de troca foi alterado por outra operação. Atualize e tente novamente');
    }
  }

  private async changeOrderStatus(manager: EntityManager, order: Order, to: OrderStatus): Promise<void> {
    const result = await manager.update(Order, { id: order.id, status: order.status }, { status: to });
    if (!result.affected) {
      throw new ConflictException('A compra foi alterada por outra operação. Atualize e tente novamente');
    }
  }

}
