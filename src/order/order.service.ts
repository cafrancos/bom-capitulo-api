import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { Order, PaymentSnapshot, DeliveryAddressSnapshot } from './order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { CustomerService } from '../customer/customer.service';
import { CouponService } from '../coupon/coupon.service';
import { Coupon } from '../coupon/coupon.entity';
import { CreditCard } from '../credit-card/credit-card.entity';
import { Address } from '../address/address.entity';
import { withCustomerSummary } from '../common/customer-summary';
import { OrderStatus, assertStatus } from './order-status';
import { CardOperator } from './card-operator';
import { StockService } from '../stock/stock.service';
import { Book } from '../book/book.entity';
import { calculateFreight } from './freight';

//valor mínimo a ser pago com cada cartão
const MIN_CARD_AMOUNT = 10;

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}
@Injectable()
export class OrderService {

  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    private dataSource: DataSource,
    private customerService: CustomerService,
    private couponService: CouponService,
    private stockService: StockService,
  ) {}

  //realiza a compra a partir do carrinho
  async create(customerId: number, dto: CreateOrderDto) {
    await this.customerService.findOne(customerId);

    return this.dataSource.transaction(async manager => {
      // RF0035 - endereço de entrega
      const deliveryAddress = await this.resolveDeliveryAddress(manager, customerId, dto);

      // Cópia dos itens no momento da compra. Título e preço vêm do cadastro do livro (RF0052),
      // nunca da requisição: a tela só informa qual livro e quantas unidades.
      const books = await manager.findBy(Book, { id: In(dto.items.map(item => item.bookId)) });
      const items = dto.items.map(item => {
        const book = books.find(found => found.id === item.bookId);
        if (!book || !book.active || book.price === null) {
          throw new BadRequestException(`O livro ${item.bookId} não está disponível para venda`);
        }
        return { bookId: book.id, title: book.title, unitPrice: round(book.price), quantity: item.quantity };
      });

      // RN0031/RN0032 - revalida o estoque e retira os itens do carrinho;
      await this.stockService.reserveForOrder(manager, customerId, items);

      // RF0034 - frete calculado aqui, pelo estado de entrega e pelo peso dos livros
      const totalWeight = dto.items.reduce(
        (sum, item) => sum + books.find(book => book.id === item.bookId)!.dimensions.weight * item.quantity, 0,
      );
      const freight = calculateFreight(deliveryAddress.state, totalWeight);
      if (freight === null) {
        throw new BadRequestException(`Não há entrega para o estado ${deliveryAddress.state}`);
      }

      const subtotal = round(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
      const total = round(subtotal + freight);

      
      const coupons = (await this.couponService.resolveForOrder(manager, customerId, dto.couponCodes ?? []))
        .sort((a, b) => Number(b.type === 'PROMOTIONAL') - Number(a.type === 'PROMOTIONAL'));

      //apenas um cupom promocional por compra
      if (coupons.filter(coupon => coupon.type === 'PROMOTIONAL').length > 1) {
        throw new BadRequestException('Apenas um cupom promocional pode ser utilizado por compra');
      }

      const couponTotal = round(coupons.reduce((sum, coupon) => sum + coupon.value, 0));

      // não permite cupom desnecessário (os demais já cobririam a compra)
      if (coupons.length > 1) {
        const smallest = Math.min(...coupons.map(coupon => coupon.value));
        if (couponTotal - smallest >= total) {
          throw new BadRequestException('Há cupons desnecessários: os demais já cobrem o valor da compra');
        }
      }

      const couponApplied = Math.min(couponTotal, total);
      const remaining = round(total - couponApplied);

      // O valor pago com cartões precisa fechar exatamente o restante
      const cardTotal = round(dto.cardPayments.reduce((sum, card) => sum + card.amount, 0));
      if (Math.abs(cardTotal - remaining) > 0.009) {
        throw new BadRequestException(
          `O valor pago com cartões (${formatBRL(cardTotal)}) deve ser igual ao valor restante (${formatBRL(remaining)})`,
        );
      }

      // RN0035 - com cupons, se o restante for menor que R$ 10,00 ele pode ser pago
      // abaixo do mínimo, mas em um único cartão
      const smallRemainderWithCoupons = coupons.length > 0 && remaining < MIN_CARD_AMOUNT;
      if (smallRemainderWithCoupons && dto.cardPayments.length > 1) {
        throw new BadRequestException(
          `Com cupons, o restante abaixo de ${formatBRL(MIN_CARD_AMOUNT)} deve ser pago em um único cartão`,
        );
      }
      // RN0034 - nos demais casos, mínimo de R$ 10,00 por cartão
      if (!smallRemainderWithCoupons && dto.cardPayments.some(card => card.amount < MIN_CARD_AMOUNT)) {
        throw new BadRequestException(`O valor mínimo por cartão é ${formatBRL(MIN_CARD_AMOUNT)}`);
      }

      const savedCardIds = dto.cardPayments.filter(card => card.creditCardId).map(card => card.creditCardId);
      if (new Set(savedCardIds).size !== savedCardIds.length) {
        throw new BadRequestException('O mesmo cartão foi informado mais de uma vez');
      }

      const cardPayments: PaymentSnapshot[] = [];
      for (const card of dto.cardPayments) {
        if (card.creditCardId) {
          // Cartão cadastrado: confere se pertence ao cliente e usa os dados do cadastro
          const saved = await manager.findOne(CreditCard, {
            where: { id: card.creditCardId, customer: { id: customerId } },
          });
          if (!saved) {
            throw new BadRequestException('Cartão de crédito não encontrado para este cliente');
          }
          cardPayments.push({
            method: 'CREDIT_CARD', amount: round(card.amount),
            creditCardId: saved.id, brand: saved.brand, lastFourDigits: saved.lastFourDigits,
          });
        } else {
          // Cartão informado só para esta compra (RF0036)
          cardPayments.push({
            method: 'CREDIT_CARD', amount: round(card.amount),
            brand: card.brand, lastFourDigits: card.lastFourDigits,
          });
        }
      }

      // Registra quanto de cada cupom foi efetivamente usado
      let toCover = total;
      const couponPayments: PaymentSnapshot[] = coupons.map(coupon => {
        const amount = round(Math.min(coupon.value, toCover));
        toCover = round(toCover - amount);
        return { method: 'COUPON', amount, couponCode: coupon.code, couponType: coupon.type };
      });

      
      //garante que duas compras simultâneas não usem o mesmo cupom.
      for (const coupon of coupons.filter(c => c.type === 'EXCHANGE')) {
        const result = await manager.update(Coupon, { id: coupon.id, isUsed: false }, { isUsed: true });
        if (!result.affected) {
          throw new BadRequestException(`Cupom ${coupon.code} já foi utilizado`);
        }
      }

      // RN0036 - gera cupom de troca com a diferença, apenas do que sobrou dos cupons de troca
      const exchangeValue = coupons
        .filter(coupon => coupon.type === 'EXCHANGE')
        .reduce((sum, coupon) => sum + coupon.value, 0);
      const exchangeUsed = couponPayments
        .filter(payment => payment.couponType === 'EXCHANGE')
        .reduce((sum, payment) => sum + payment.amount, 0);
      const exchangeLeftover = round(exchangeValue - exchangeUsed);
      let generatedCoupon: Coupon | null = null;
      if (exchangeLeftover > 0) {
        generatedCoupon = await this.couponService.generateExchangeCoupon(manager, customerId, exchangeLeftover);
      }

      const order = await manager.save(
        manager.create(Order, {
          status: OrderStatus.PROCESSING,
          subtotal,
          freight,
          total,
          items,
          deliveryAddress,
          payments: [...couponPayments, ...cardPayments],
          generatedCouponCode: generatedCoupon?.code ?? null,
          customer: { id: customerId },
        }),
      );

      return {
        ...order,
        generatedCoupon: generatedCoupon ? { code: generatedCoupon.code, value: generatedCoupon.value } : null,
      };
    });
  }

  // Pedidos do cliente, mais recentes primeiro
  async findAll(customerId: number): Promise<Order[]> {
    await this.customerService.findOne(customerId);
    return this.orderRepository.find({
      where: { customer: { id: customerId } },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(customerId: number, id: number): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id, customer: { id: customerId } },
    });
    if (!order) {
      throw new NotFoundException('Pedido não encontrado');
    }
    return order;
  }

  // ---- Administrador ----

  // Todas as compras, opcionalmente filtradas por status, mais recentes primeiro
  async findAllForAdmin(status?: OrderStatus) {
    const orders = await this.orderRepository.find({
      where: status ? { status } : {},
      relations: { customer: true },
      order: { createdAt: 'DESC' },
    });
    return orders.map(order => withCustomerSummary(order));
  }

  async findOneForAdmin(id: number) {
    return withCustomerSummary(await this.findById(id));
  }

  // RN0037/RN0038 - valida cupons e cartões (operadora simulada): APROVADA ou REPROVADA
  async validatePayment(id: number) {
    return this.dataSource.transaction(async manager => {
      const order = await manager.findOne(Order, { where: { id }, relations: { customer: true } });
      if (!order) {
        throw new NotFoundException('Pedido não encontrado');
      }
      assertStatus(order, OrderStatus.PROCESSING, 'validar o pagamento');

      const problems = await this.couponService.validateOrderCoupons(manager, order);
      for (const payment of order.payments.filter(p => p.method === 'CREDIT_CARD')) {
        const result = CardOperator.authorize(payment);
        if (!result.approved) {
          problems.push(result.message!);
        }
      }

      const approved = problems.length === 0;
      const status = approved ? OrderStatus.APPROVED : OrderStatus.REJECTED;
      const statusReason = approved ? null : problems.join('; ');

      await this.changeStatus(manager, order, status, { statusReason });
      if (approved) {
        // RF0053/RN0028 - baixa no estoque somente na compra aprovada
        await this.stockService.deductForApprovedOrder(manager, order.items);
      } else {
        // RN0028 - compra não aprovada: os itens deixam de estar bloqueados e continuam no estoque
        await this.couponService.releaseForRejectedOrder(manager, order);
      }
      return withCustomerSummary({ ...order, status, statusReason });
    });
  }

  // RF0039/RN0039 - despacha uma compra aprovada: EM TRANSPORTE
  async dispatch(id: number) {
    return this.moveStatus(id, OrderStatus.APPROVED, OrderStatus.IN_TRANSIT, 'despachar');
  }

  // RF0040/RN0040 - confirma a entrega: ENTREGUE
  async deliver(id: number) {
    return this.moveStatus(id, OrderStatus.IN_TRANSIT, OrderStatus.DELIVERED, 'confirmar a entrega');
  }

  private async findById(id: number): Promise<Order> {
    const order = await this.orderRepository.findOne({ where: { id }, relations: { customer: true } });
    if (!order) {
      throw new NotFoundException('Pedido não encontrado');
    }
    return order;
  }

  private async moveStatus(id: number, from: OrderStatus, to: OrderStatus, action: string) {
    const order = await this.findById(id);
    assertStatus(order, from, action);
    await this.changeStatus(this.orderRepository.manager, order, to);
    return withCustomerSummary({ ...order, status: to });
  }

  // Só altera se o status ainda for o lido (evita duas alterações simultâneas no mesmo pedido)
  private async changeStatus(
    manager: EntityManager, order: Order, to: OrderStatus, extra: Partial<Order> = {},
  ): Promise<void> {
    const result = await manager.update(Order, { id: order.id, status: order.status }, { status: to, ...extra });
    if (!result.affected) {
      throw new ConflictException('O pedido foi alterado por outra operação. Atualize e tente novamente');
    }
  }

  // Endereço cadastrado do cliente (addressId) ou informado só para esta compra
  private async resolveDeliveryAddress(
    manager: EntityManager, customerId: number, dto: CreateOrderDto,
  ): Promise<DeliveryAddressSnapshot> {
    if (dto.addressId !== undefined && dto.deliveryAddress) {
      throw new BadRequestException('Informe um endereço cadastrado ou um novo endereço, não ambos');
    }

    if (dto.addressId === undefined) {
      if (!dto.deliveryAddress) {
        throw new BadRequestException('Informe o endereço de entrega');
      }
      return { ...dto.deliveryAddress };
    }

    const saved = await manager.findOne(Address, {
      where: { id: dto.addressId, customer: { id: customerId } },
    });
    if (!saved) {
      throw new BadRequestException('Endereço não encontrado para este cliente');
    }
    return {
      identifierName: saved.identifierName,
      residenceType: saved.residenceType,
      streetType: saved.streetType,
      street: saved.street,
      number: saved.number,
      complement: saved.complement ?? undefined,
      neighborhood: saved.neighborhood,
      zipCode: saved.zipCode,
      city: saved.city,
      state: saved.state,
      country: saved.country,
      notes: saved.notes ?? undefined,
    };
  }

}
