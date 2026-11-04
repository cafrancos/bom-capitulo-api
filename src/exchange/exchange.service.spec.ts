import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ExchangeService } from './exchange.service';
import { ExchangeRequest } from './exchange-request.entity';
import { Order } from '../order/order.entity';
import { OrderStatus } from '../order/order-status';
import { CustomerService } from '../customer/customer.service';
import { CouponService } from '../coupon/coupon.service';
import { NotificationService } from '../notification/notification.service';
import { StockService } from '../stock/stock.service';

const CUSTOMER_ID = 1;
const ORDER_ID = 10;

// Compra entregue: 2 x Dom Casmurro (R$ 40,00) + 1 x O Cortiço (R$ 25,00)
function deliveredOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: ORDER_ID, status: OrderStatus.DELIVERED,
    items: [
      { bookId: 1, title: 'Dom Casmurro', unitPrice: 40, quantity: 2 },
      { bookId: 2, title: 'O Cortiço', unitPrice: 25, quantity: 1 },
    ],
    ...overrides,
  } as Order;
}

function exchangeRequest(overrides: Partial<ExchangeRequest> = {}): ExchangeRequest {
  return {
    id: 5, status: OrderStatus.IN_EXCHANGE, wholeOrder: false,
    items: [{ bookId: 1, title: 'Dom Casmurro', unitPrice: 40, quantity: 1 }],
    value: 40, reason: null, returnToStock: null, generatedCouponCode: null,
    orderId: ORDER_ID, order: deliveredOrder(),
    customerId: CUSTOMER_ID, customer: { id: CUSTOMER_ID, name: 'Maria', email: 'maria@teste.com', passwordHash: 'x' },
    ...overrides,
  } as ExchangeRequest;
}

describe('ExchangeService', () => {
  let service: ExchangeService;
  let manager: { findOne: jest.Mock; find: jest.Mock; update: jest.Mock; save: jest.Mock; create: jest.Mock };
  let exchangeRepository: { find: jest.Mock };
  let couponService: { generateExchangeCoupon: jest.Mock };
  let notificationService: { notify: jest.Mock };
  let stockService: { returnToStock: jest.Mock };
  let customerService: { findOne: jest.Mock };

  beforeEach(async () => {
    manager = {
      findOne: jest.fn(),
      find: jest.fn().mockResolvedValue([]),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      create: jest.fn((_entity, data) => data),
      save: jest.fn(async data => ({ id: 5, ...data })),
    };
    exchangeRepository = { find: jest.fn().mockResolvedValue([]) };
    couponService = {
      generateExchangeCoupon: jest.fn(async (_manager, _customerId, value) => ({ code: 'TROCA-ABC12345', value })),
    };
    notificationService = { notify: jest.fn() };
    stockService = { returnToStock: jest.fn() };
    customerService = { findOne: jest.fn().mockResolvedValue({ id: CUSTOMER_ID }) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExchangeService,
        { provide: getRepositoryToken(ExchangeRequest), useValue: exchangeRepository },
        { provide: DataSource, useValue: { transaction: jest.fn(callback => callback(manager)) } },
        { provide: CustomerService, useValue: customerService },
        { provide: CouponService, useValue: couponService },
        { provide: NotificationService, useValue: notificationService },
        { provide: StockService, useValue: stockService },
      ],
    }).compile();

    service = module.get<ExchangeService>(ExchangeService);
  });

  describe('request (RF0041 / RN0041 / RN0043 - solicitar troca)', () => {

    it('cria pedido de troca EM TROCA para os itens selecionados, com o valor pago por eles', async () => {
      manager.findOne.mockResolvedValue(deliveredOrder());

      const exchange = await service.request(CUSTOMER_ID, ORDER_ID, {
        items: [{ bookId: 1, quantity: 1 }], reason: 'Livro com defeito',
      });

      expect(exchange).toMatchObject({
        status: OrderStatus.IN_EXCHANGE, wholeOrder: false, value: 40, reason: 'Livro com defeito',
        items: [{ bookId: 1, title: 'Dom Casmurro', unitPrice: 40, quantity: 1 }],
      });
      // Troca parcial: a compra continua ENTREGUE
      expect(manager.update).not.toHaveBeenCalled();
    });

    it('sem itens informados troca toda a compra e a compra fica EM TROCA', async () => {
      manager.findOne.mockResolvedValue(deliveredOrder());

      const exchange = await service.request(CUSTOMER_ID, ORDER_ID, {});

      expect(exchange).toMatchObject({ wholeOrder: true, value: 105 });
      expect(manager.update).toHaveBeenCalledWith(
        Order, { id: ORDER_ID, status: OrderStatus.DELIVERED }, { status: OrderStatus.IN_EXCHANGE },
      );
    });

    it('selecionar todos os itens também é troca de toda a compra', async () => {
      manager.findOne.mockResolvedValue(deliveredOrder());

      const exchange = await service.request(CUSTOMER_ID, ORDER_ID, {
        items: [{ bookId: 1, quantity: 2 }, { bookId: 2, quantity: 1 }],
      });

      expect(exchange.wholeOrder).toBe(true);
    });

    it('RN0043 - recusa troca de compra que não foi ENTREGUE', async () => {
      manager.findOne.mockResolvedValue(deliveredOrder({ status: OrderStatus.IN_TRANSIT }));

      await expect(service.request(CUSTOMER_ID, ORDER_ID, {})).rejects.toThrow(
        'Não é possível solicitar troca: o status atual é EM TRANSPORTE e deveria ser ENTREGUE',
      );
    });

    it('recusa compra de outro cliente ou inexistente', async () => {
      manager.findOne.mockResolvedValue(null);

      await expect(service.request(CUSTOMER_ID, ORDER_ID, {})).rejects.toThrow(NotFoundException);
    });

    it('recusa livro que não faz parte da compra', async () => {
      manager.findOne.mockResolvedValue(deliveredOrder());

      await expect(service.request(CUSTOMER_ID, ORDER_ID, { items: [{ bookId: 99, quantity: 1 }] }))
        .rejects.toThrow('O livro 99 não faz parte desta compra');
    });

    it('recusa quantidade maior que a comprada', async () => {
      manager.findOne.mockResolvedValue(deliveredOrder());

      await expect(service.request(CUSTOMER_ID, ORDER_ID, { items: [{ bookId: 1, quantity: 3 }] }))
        .rejects.toThrow('Quantidade para troca de "Dom Casmurro" maior que a disponível (2)');
    });

    it('desconta itens já solicitados em trocas anteriores', async () => {
      manager.findOne.mockResolvedValue(deliveredOrder());
      manager.find.mockResolvedValue([exchangeRequest()]);

      await expect(service.request(CUSTOMER_ID, ORDER_ID, { items: [{ bookId: 1, quantity: 2 }] }))
        .rejects.toThrow('Quantidade para troca de "Dom Casmurro" maior que a disponível (1)');

      const exchange = await service.request(CUSTOMER_ID, ORDER_ID, {
        items: [{ bookId: 1, quantity: 1 }, { bookId: 2, quantity: 1 }],
      });
      // Os itens restantes não tornam a troca "da compra inteira", pois já houve troca parcial
      expect(exchange.wholeOrder).toBe(false);
    });

    it('não permite trocar a compra inteira quando já há itens em troca', async () => {
      manager.findOne.mockResolvedValue(deliveredOrder());
      manager.find.mockResolvedValue([exchangeRequest()]);

      await expect(service.request(CUSTOMER_ID, ORDER_ID, {})).rejects.toThrow('Esta compra já tem itens em troca');
    });

    it('recusa o mesmo livro informado duas vezes', async () => {
      manager.findOne.mockResolvedValue(deliveredOrder());

      await expect(service.request(CUSTOMER_ID, ORDER_ID, {
        items: [{ bookId: 1, quantity: 1 }, { bookId: 1, quantity: 1 }],
      })).rejects.toThrow('O mesmo livro foi informado mais de uma vez');
    });
  });

  describe('authorize (RF0042 / RN0046)', () => {

    it('autoriza troca EM TROCA e notifica o cliente', async () => {
      manager.findOne.mockResolvedValue(exchangeRequest());

      const exchange = await service.authorize(5);

      expect(exchange.status).toBe(OrderStatus.EXCHANGE_AUTHORIZED);
      expect(manager.update).toHaveBeenCalledWith(
        ExchangeRequest, { id: 5, status: OrderStatus.IN_EXCHANGE }, { status: OrderStatus.EXCHANGE_AUTHORIZED },
      );
      expect(notificationService.notify).toHaveBeenCalledWith(
        manager, CUSTOMER_ID, expect.stringContaining('Sua troca #5 da compra #10 foi autorizada'),
      );
      expect(exchange.customer).toEqual({ id: CUSTOMER_ID, name: 'Maria', email: 'maria@teste.com' });
    });

    it('troca da compra inteira: a compra também fica TROCA AUTORIZADA', async () => {
      manager.findOne.mockResolvedValue(exchangeRequest({
        wholeOrder: true, order: deliveredOrder({ status: OrderStatus.IN_EXCHANGE }),
      }));

      await service.authorize(5);

      expect(manager.update).toHaveBeenCalledWith(
        Order, { id: ORDER_ID, status: OrderStatus.IN_EXCHANGE }, { status: OrderStatus.EXCHANGE_AUTHORIZED },
      );
    });

    it('não autoriza troca que não está EM TROCA', async () => {
      manager.findOne.mockResolvedValue(exchangeRequest({ status: OrderStatus.EXCHANGED }));

      await expect(service.authorize(5)).rejects.toThrow(BadRequestException);
      expect(notificationService.notify).not.toHaveBeenCalled();
    });

    it('troca inexistente → NotFound', async () => {
      manager.findOne.mockResolvedValue(null);

      await expect(service.authorize(5)).rejects.toThrow('Pedido de troca não encontrado');
    });

    it('recusa quando outra operação alterou a troca ao mesmo tempo', async () => {
      manager.findOne.mockResolvedValue(exchangeRequest());
      manager.update.mockResolvedValue({ affected: 0 });

      await expect(service.authorize(5)).rejects.toThrow(ConflictException);
    });
  });

  describe('receive (RF0044 / RN0042 / RF0045)', () => {

    it('confirma recebimento: TROCADO, registra retorno ao estoque e gera cupom com o valor dos itens', async () => {
      manager.findOne.mockResolvedValue(exchangeRequest({ status: OrderStatus.EXCHANGE_AUTHORIZED }));

      const exchange = await service.receive(5, { returnToStock: true });

      expect(couponService.generateExchangeCoupon).toHaveBeenCalledWith(manager, CUSTOMER_ID, 40);
      expect(manager.update).toHaveBeenCalledWith(
        ExchangeRequest,
        { id: 5, status: OrderStatus.EXCHANGE_AUTHORIZED },
        { status: OrderStatus.EXCHANGED, returnToStock: true, generatedCouponCode: 'TROCA-ABC12345' },
      );
      expect(exchange).toMatchObject({
        status: OrderStatus.EXCHANGED, returnToStock: true,
        generatedCoupon: { code: 'TROCA-ABC12345', value: 40 },
      });
      expect(notificationService.notify).toHaveBeenCalledWith(
        manager, CUSTOMER_ID, expect.stringContaining('cupom de troca TROCA-ABC12345 de R$ 40,00'),
      );
      // RF0054 - reentrada dos itens trocados no estoque
      expect(stockService.returnToStock).toHaveBeenCalledWith(manager, exchangeRequest().items);
    });

    it('sem retorno ao estoque, não dá reentrada dos itens', async () => {
      manager.findOne.mockResolvedValue(exchangeRequest({ status: OrderStatus.EXCHANGE_AUTHORIZED }));

      await service.receive(5, { returnToStock: false });

      expect(stockService.returnToStock).not.toHaveBeenCalled();
      expect(couponService.generateExchangeCoupon).toHaveBeenCalled();
    });

    it('troca da compra inteira: a compra fica TROCADO', async () => {
      manager.findOne.mockResolvedValue(exchangeRequest({
        status: OrderStatus.EXCHANGE_AUTHORIZED, wholeOrder: true,
        order: deliveredOrder({ status: OrderStatus.EXCHANGE_AUTHORIZED }),
      }));

      await service.receive(5, { returnToStock: false });

      expect(manager.update).toHaveBeenCalledWith(
        Order, { id: ORDER_ID, status: OrderStatus.EXCHANGE_AUTHORIZED }, { status: OrderStatus.EXCHANGED },
      );
    });

    it('não confirma recebimento de troca ainda não autorizada', async () => {
      manager.findOne.mockResolvedValue(exchangeRequest());

      await expect(service.receive(5, { returnToStock: true })).rejects.toThrow(
        'Não é possível confirmar o recebimento dos itens: o status atual é EM TROCA e deveria ser TROCA AUTORIZADA',
      );
      expect(couponService.generateExchangeCoupon).not.toHaveBeenCalled();
    });
  });

  describe('consultas', () => {

    it('RF0043 - administrador filtra pedidos de troca por status', async () => {
      exchangeRepository.find.mockResolvedValue([exchangeRequest()]);

      const exchanges = await service.findAllForAdmin(OrderStatus.IN_EXCHANGE);

      expect(exchangeRepository.find).toHaveBeenCalledWith(expect.objectContaining({
        where: { status: OrderStatus.IN_EXCHANGE },
      }));
      expect(exchanges[0].customer).toEqual({ id: CUSTOMER_ID, name: 'Maria', email: 'maria@teste.com' });
    });

    it('cliente consulta as próprias trocas', async () => {
      await service.findByCustomer(CUSTOMER_ID);

      expect(exchangeRepository.find).toHaveBeenCalledWith(expect.objectContaining({
        where: { customerId: CUSTOMER_ID },
      }));
    });
  });
});
