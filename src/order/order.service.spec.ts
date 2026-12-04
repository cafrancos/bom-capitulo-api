import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { OrderService } from './order.service';
import { Order } from './order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { CustomerService } from '../customer/customer.service';
import { CouponService } from '../coupon/coupon.service';
import { StockService } from '../stock/stock.service';
import { Coupon } from '../coupon/coupon.entity';
import { CreditCard } from '../credit-card/credit-card.entity';
import { Address } from '../address/address.entity';
import { Book } from '../book/book.entity';
import { OrderStatus } from './order-status';

const CUSTOMER_ID = 1;

// Livros do cadastro que o manager "encontra": preço e peso usados no pedido (RF0052 / RF0034)
const CATALOG = [
  { id: 1, title: 'Dom Casmurro', price: 40, active: true, dimensions: { weight: 1.25 } },
  { id: 2, title: 'Livro com centavos', price: 19.9, active: true, dimensions: { weight: 0.35 } },
  { id: 3, title: 'Livro leve', price: 15, active: true, dimensions: { weight: 0 } },
  { id: 4, title: 'Livro inativo', price: 30, active: false, dimensions: { weight: 0.5 } },
  { id: 5, title: 'Livro sem preço', price: null, active: true, dimensions: { weight: 0.5 } },
];

// Carrinho padrão: 2 x R$ 40,00 + R$ 20,00 de frete (SP: R$ 10,00 + 2,5 kg x R$ 4,00) = R$ 100,00
function buildDto(overrides: Partial<CreateOrderDto> = {}): CreateOrderDto {
  return {
    items: [{ bookId: 1, title: 'Dom Casmurro', unitPrice: 40, quantity: 2 }],
    freight: 20,
    deliveryAddress: {
      residenceType: 'Casa', streetType: 'Rua', street: 'das Flores', number: '100',
      neighborhood: 'Centro', zipCode: '01001-000', city: 'São Paulo', state: 'SP', country: 'Brasil',
    },
    cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 100 }],
    ...overrides,
  };
}

function coupon(code: string, type: 'PROMOTIONAL' | 'EXCHANGE', value: number, id = 0): Coupon {
  return { id, code, type, value, isUsed: false, expirationDate: null, customer: null, createdAt: new Date() };
}

describe('OrderService', () => {
  let service: OrderService;
  let manager: { findOne: jest.Mock; findBy: jest.Mock; update: jest.Mock; save: jest.Mock; create: jest.Mock };
  let stockService: { reserveForOrder: jest.Mock; deductForApprovedOrder: jest.Mock };
  let couponService: {
    resolveForOrder: jest.Mock; generateExchangeCoupon: jest.Mock;
    validateOrderCoupons: jest.Mock; releaseForRejectedOrder: jest.Mock;
  };
  let customerService: { findOne: jest.Mock };
  let orderRepository: { find: jest.Mock; findOne: jest.Mock; manager: { update: jest.Mock } };
  let dataSource: { transaction: jest.Mock };

  // Cadastros do cliente que o manager "encontra" no banco
  let savedCards: Array<CreditCard & { customerId: number }>;
  let savedAddresses: Array<Address & { customerId: number }>;

  beforeEach(async () => {
    savedCards = [
      { id: 7, brand: 'Mastercard', lastFourDigits: '4242', customerId: CUSTOMER_ID } as any,
      { id: 8, brand: 'Elo', lastFourDigits: '9999', customerId: CUSTOMER_ID } as any,
      { id: 99, brand: 'Visa', lastFourDigits: '0000', customerId: 2 } as any,
    ];
    savedAddresses = [
      {
        id: 3, identifierName: 'Casa', residenceType: 'Casa', streetType: 'Avenida', street: 'Paulista',
        number: '1000', complement: 'Apto 42', neighborhood: 'Bela Vista', zipCode: '01310-100', city: 'São Paulo',
        state: 'SP', country: 'Brasil', notes: null, customerId: CUSTOMER_ID,
      } as any,
      { id: 50, street: 'Outro cliente', customerId: 2 } as any,
    ];

    manager = {
      findOne: jest.fn(async (entity, { where }) => {
        const source: any[] = entity === CreditCard ? savedCards : entity === Address ? savedAddresses : [];
        return source.find(row => row.id === where.id && row.customerId === where.customer.id) ?? null;
      }),
      findBy: jest.fn(async (entity, where) =>
        entity === Book ? CATALOG.filter(book => (where.id.value as number[]).includes(book.id)) : []),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      create: jest.fn((_entity, data) => data),
      save: jest.fn(async data => ({ id: 10, createdAt: new Date('2026-10-16'), ...data })),
    };
    dataSource = { transaction: jest.fn(callback => callback(manager)) };
    couponService = {
      resolveForOrder: jest.fn().mockResolvedValue([]),
      generateExchangeCoupon: jest.fn(async (_manager, _customerId, value) => coupon('TROCA-123', 'EXCHANGE', value)),
      validateOrderCoupons: jest.fn().mockResolvedValue([]),
      releaseForRejectedOrder: jest.fn(),
    };
    customerService = { findOne: jest.fn().mockResolvedValue({ id: CUSTOMER_ID }) };
    stockService = { reserveForOrder: jest.fn(), deductForApprovedOrder: jest.fn() };
    orderRepository = {
      find: jest.fn(), findOne: jest.fn(),
      manager: { update: jest.fn().mockResolvedValue({ affected: 1 }) },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: getRepositoryToken(Order), useValue: orderRepository },
        { provide: DataSource, useValue: dataSource },
        { provide: CustomerService, useValue: customerService },
        { provide: CouponService, useValue: couponService },
        { provide: StockService, useValue: stockService },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
  });

  describe('create (finalizar compra)', () => {

    it('cria o pedido EM PROCESSAMENTO com subtotal, frete, total e cópia dos itens', async () => {
      const order = await service.create(CUSTOMER_ID, buildDto());

      expect(order.status).toBe('PROCESSING');
      expect(order.subtotal).toBe(80);
      expect(order.freight).toBe(20);
      expect(order.total).toBe(100);
      expect(order.items).toEqual([{ bookId: 1, title: 'Dom Casmurro', unitPrice: 40, quantity: 2 }]);
      expect(order.payments).toEqual([
        { method: 'CREDIT_CARD', amount: 100, brand: 'Visa', lastFourDigits: '1111' },
      ]);
      expect(order.generatedCoupon).toBeNull();
      expect(order.customer).toEqual({ id: CUSTOMER_ID });
    });

    it('arredonda valores com centavos corretamente', async () => {
      // 3 x R$ 19,90 + frete SP (R$ 10,00 + 1,05 kg x R$ 4,00 = R$ 14,20)
      const order = await service.create(CUSTOMER_ID, buildDto({
        items: [{ bookId: 2, quantity: 3 }],
        cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 73.9 }],
      }));

      expect(order.subtotal).toBe(59.7);
      expect(order.freight).toBe(14.2);
      expect(order.total).toBe(73.9);
    });

    describe('RF0052 / RF0034 - preço e frete calculados pela API', () => {

      it('ignora o preço, o título e o frete enviados pela tela', async () => {
        const order = await service.create(CUSTOMER_ID, buildDto({
          items: [{ bookId: 1, title: 'Título alterado', unitPrice: 0.01, quantity: 2 }],
          freight: 0,
        }));

        expect(order.items).toEqual([{ bookId: 1, title: 'Dom Casmurro', unitPrice: 40, quantity: 2 }]);
        expect(order.freight).toBe(20);
        expect(order.total).toBe(100);
      });

      it('cartões que pagam só o valor adulterado não fecham o total', async () => {
        await expect(service.create(CUSTOMER_ID, buildDto({
          items: [{ bookId: 1, unitPrice: 1, quantity: 2 }],
          freight: 0,
          cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 10 }],
        }))).rejects.toThrow('O valor pago com cartões (R$ 10,00) deve ser igual ao valor restante (R$ 100,00)');
      });

      it('frete pela região do estado de entrega', async () => {
        // Nordeste: R$ 28,00 + 2,5 kg x R$ 4,00 = R$ 38,00
        const order = await service.create(CUSTOMER_ID, buildDto({
          deliveryAddress: { ...buildDto().deliveryAddress!, state: 'ba' },
          cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 118 }],
        }));

        expect(order.freight).toBe(38);
      });

      it('recusa estado de entrega sem região de frete', async () => {
        await expect(service.create(CUSTOMER_ID, buildDto({
          deliveryAddress: { ...buildDto().deliveryAddress!, state: 'XX' },
        }))).rejects.toThrow('Não há entrega para o estado XX');
      });

      it.each([
        ['inexistente', 999],
        ['inativo', 4],
        ['sem preço de venda', 5],
      ])('recusa livro %s', async (_case, bookId) => {
        await expect(service.create(CUSTOMER_ID, buildDto({ items: [{ bookId, quantity: 1 }] })))
          .rejects.toThrow(`O livro ${bookId} não está disponível para venda`);
        expect(stockService.reserveForOrder).not.toHaveBeenCalled();
      });
    });

    it('não inicia a compra para cliente inexistente', async () => {
      customerService.findOne.mockRejectedValue(new NotFoundException('Cliente não encontrado'));

      await expect(service.create(CUSTOMER_ID, buildDto())).rejects.toThrow(NotFoundException);
      expect(dataSource.transaction).not.toHaveBeenCalled();
    });

    describe('RN0031 / RN0032 / RN0028 - estoque na finalização', () => {

      it('revalida o estoque dos itens e os retira do carrinho do cliente', async () => {
        await service.create(CUSTOMER_ID, buildDto());

        expect(stockService.reserveForOrder).toHaveBeenCalledWith(manager, CUSTOMER_ID, [
          { bookId: 1, title: 'Dom Casmurro', unitPrice: 40, quantity: 2 },
        ]);
      });

      it('recusa a compra quando o estoque não é suficiente', async () => {
        stockService.reserveForOrder.mockRejectedValue(
          new BadRequestException('Estoque insuficiente para "Dom Casmurro": disponível 1 unidade(s)'),
        );

        await expect(service.create(CUSTOMER_ID, buildDto())).rejects.toThrow('Estoque insuficiente para "Dom Casmurro"');
        expect(manager.save).not.toHaveBeenCalled();
      });
    });

    describe('RF0035 - endereço de entrega', () => {

      it('usa uma cópia do endereço cadastrado quando informado addressId', async () => {
        const order = await service.create(CUSTOMER_ID, buildDto({ deliveryAddress: undefined, addressId: 3 }));

        expect(order.deliveryAddress).toMatchObject({
          street: 'Paulista', number: '1000', complement: 'Apto 42', city: 'São Paulo',
        });
      });

      it('usa o endereço informado só para esta compra', async () => {
        const order = await service.create(CUSTOMER_ID, buildDto());

        expect(order.deliveryAddress).toMatchObject({ street: 'das Flores', number: '100' });
      });

      it('recusa endereço cadastrado de outro cliente', async () => {
        await expect(service.create(CUSTOMER_ID, buildDto({ deliveryAddress: undefined, addressId: 50 })))
          .rejects.toThrow('Endereço não encontrado para este cliente');
      });

      it('recusa quando são informados endereço cadastrado e novo ao mesmo tempo', async () => {
        await expect(service.create(CUSTOMER_ID, buildDto({ addressId: 3 })))
          .rejects.toThrow('não ambos');
      });

      it('recusa compra sem endereço de entrega', async () => {
        await expect(service.create(CUSTOMER_ID, buildDto({ deliveryAddress: undefined })))
          .rejects.toThrow('Informe o endereço de entrega');
      });
    });

    describe('RF0036 / RN0034 - pagamento com cartões', () => {

      it('exige que o valor dos cartões feche o total da compra', async () => {
        const dto = buildDto({ cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 90 }] });

        await expect(service.create(CUSTOMER_ID, dto)).rejects.toThrow(
          'O valor pago com cartões (R$ 90,00) deve ser igual ao valor restante (R$ 100,00)',
        );
      });

      it('permite dividir o pagamento em mais de um cartão', async () => {
        const order = await service.create(CUSTOMER_ID, buildDto({
          cardPayments: [
            { brand: 'Visa', lastFourDigits: '1111', amount: 60 },
            { brand: 'Elo', lastFourDigits: '2222', amount: 40 },
          ],
        }));

        expect(order.payments).toHaveLength(2);
      });

      it('RN0034 - recusa cartão com valor abaixo de R$ 10,00 quando não há cupom', async () => {
        const dto = buildDto({
          cardPayments: [
            { brand: 'Visa', lastFourDigits: '1111', amount: 95 },
            { brand: 'Elo', lastFourDigits: '2222', amount: 5 },
          ],
        });

        await expect(service.create(CUSTOMER_ID, dto)).rejects.toThrow('O valor mínimo por cartão é R$ 10,00');
      });

      it('usa bandeira e dígitos do cartão cadastrado do cliente', async () => {
        const order = await service.create(CUSTOMER_ID, buildDto({ cardPayments: [{ creditCardId: 7, amount: 100 }] }));

        expect(order.payments).toEqual([
          { method: 'CREDIT_CARD', amount: 100, creditCardId: 7, brand: 'Mastercard', lastFourDigits: '4242' },
        ]);
      });

      it('recusa cartão cadastrado de outro cliente', async () => {
        await expect(service.create(CUSTOMER_ID, buildDto({ cardPayments: [{ creditCardId: 99, amount: 100 }] })))
          .rejects.toThrow('Cartão de crédito não encontrado para este cliente');
      });

      it('recusa o mesmo cartão cadastrado informado duas vezes', async () => {
        const dto = buildDto({
          cardPayments: [{ creditCardId: 7, amount: 50 }, { creditCardId: 7, amount: 50 }],
        });

        await expect(service.create(CUSTOMER_ID, dto)).rejects.toThrow('O mesmo cartão foi informado mais de uma vez');
      });
    });

    describe('RF0037 / RN0033 / RN0035 / RN0036 - cupons', () => {

      it('abate o cupom de troca do total e marca o cupom como utilizado', async () => {
        couponService.resolveForOrder.mockResolvedValue([coupon('TROCA-A', 'EXCHANGE', 30, 5)]);

        const order = await service.create(CUSTOMER_ID, buildDto({
          couponCodes: ['TROCA-A'],
          cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 70 }],
        }));

        expect(order.payments).toEqual([
          { method: 'COUPON', amount: 30, couponCode: 'TROCA-A', couponType: 'EXCHANGE' },
          { method: 'CREDIT_CARD', amount: 70, brand: 'Visa', lastFourDigits: '1111' },
        ]);
        expect(manager.update).toHaveBeenCalledWith(Coupon, { id: 5, isUsed: false }, { isUsed: true });
      });

      it('recusa cupom de troca utilizado por outra compra ao mesmo tempo', async () => {
        couponService.resolveForOrder.mockResolvedValue([coupon('TROCA-A', 'EXCHANGE', 30, 5)]);
        manager.update.mockResolvedValue({ affected: 0 });

        const dto = buildDto({
          couponCodes: ['TROCA-A'],
          cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 70 }],
        });

        await expect(service.create(CUSTOMER_ID, dto)).rejects.toThrow('Cupom TROCA-A já foi utilizado');
        expect(manager.save).not.toHaveBeenCalled();
      });

      it('não marca cupom promocional como utilizado (vale para a campanha)', async () => {
        couponService.resolveForOrder.mockResolvedValue([coupon('PROMO10', 'PROMOTIONAL', 10, 1)]);

        await service.create(CUSTOMER_ID, buildDto({
          couponCodes: ['PROMO10'],
          cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 90 }],
        }));

        expect(manager.update).not.toHaveBeenCalled();
      });

      it('RN0033 - recusa mais de um cupom promocional na mesma compra', async () => {
        couponService.resolveForOrder.mockResolvedValue([
          coupon('PROMO10', 'PROMOTIONAL', 10), coupon('PROMO15', 'PROMOTIONAL', 15),
        ]);

        await expect(service.create(CUSTOMER_ID, buildDto({ couponCodes: ['PROMO10', 'PROMO15'] })))
          .rejects.toThrow('Apenas um cupom promocional pode ser utilizado por compra');
      });

      it('permite um cupom promocional junto com cupons de troca', async () => {
        couponService.resolveForOrder.mockResolvedValue([
          coupon('PROMO10', 'PROMOTIONAL', 10), coupon('TROCA-A', 'EXCHANGE', 20),
        ]);

        const order = await service.create(CUSTOMER_ID, buildDto({
          couponCodes: ['PROMO10', 'TROCA-A'],
          cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 70 }],
        }));

        expect(order.payments.filter(p => p.method === 'COUPON')).toHaveLength(2);
      });

      it('RN0035 - com cupom, permite restante abaixo de R$ 10,00 em um único cartão', async () => {
        couponService.resolveForOrder.mockResolvedValue([coupon('TROCA-A', 'EXCHANGE', 95)]);

        const order = await service.create(CUSTOMER_ID, buildDto({
          couponCodes: ['TROCA-A'],
          cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 5 }],
        }));

        expect(order.payments[1]).toMatchObject({ method: 'CREDIT_CARD', amount: 5 });
      });

      it('RN0035 - recusa restante abaixo de R$ 10,00 dividido em mais de um cartão', async () => {
        couponService.resolveForOrder.mockResolvedValue([coupon('TROCA-A', 'EXCHANGE', 95)]);

        const dto = buildDto({
          couponCodes: ['TROCA-A'],
          cardPayments: [
            { brand: 'Visa', lastFourDigits: '1111', amount: 2.5 },
            { brand: 'Elo', lastFourDigits: '2222', amount: 2.5 },
          ],
        });

        await expect(service.create(CUSTOMER_ID, dto))
          .rejects.toThrow('Com cupons, o restante abaixo de R$ 10,00 deve ser pago em um único cartão');
      });

      it('RN0034 - com cupom e restante acima de R$ 10,00, mantém o mínimo por cartão', async () => {
        couponService.resolveForOrder.mockResolvedValue([coupon('TROCA-A', 'EXCHANGE', 50)]);

        const dto = buildDto({
          couponCodes: ['TROCA-A'],
          cardPayments: [
            { brand: 'Visa', lastFourDigits: '1111', amount: 45 },
            { brand: 'Elo', lastFourDigits: '2222', amount: 5 },
          ],
        });

        await expect(service.create(CUSTOMER_ID, dto)).rejects.toThrow('O valor mínimo por cartão é R$ 10,00');
      });

      it('permite pagar a compra inteira com cupom, sem cartão', async () => {
        couponService.resolveForOrder.mockResolvedValue([coupon('TROCA-A', 'EXCHANGE', 100)]);

        const order = await service.create(CUSTOMER_ID, buildDto({ couponCodes: ['TROCA-A'], cardPayments: [] }));

        expect(order.payments).toEqual([
          { method: 'COUPON', amount: 100, couponCode: 'TROCA-A', couponType: 'EXCHANGE' },
        ]);
        expect(couponService.generateExchangeCoupon).not.toHaveBeenCalled();
      });

      it('RN0036 - gera cupom de troca com a diferença quando os cupons superam a compra', async () => {
        couponService.resolveForOrder.mockResolvedValue([coupon('TROCA-A', 'EXCHANGE', 130)]);

        const order = await service.create(CUSTOMER_ID, buildDto({ couponCodes: ['TROCA-A'], cardPayments: [] }));

        expect(couponService.generateExchangeCoupon).toHaveBeenCalledWith(manager, CUSTOMER_ID, 30);
        expect(order.generatedCoupon).toEqual({ code: 'TROCA-123', value: 30 });
        expect(order.generatedCouponCode).toBe('TROCA-123');
        // Apenas o valor da compra é registrado como usado do cupom
        expect(order.payments).toEqual([
          { method: 'COUPON', amount: 100, couponCode: 'TROCA-A', couponType: 'EXCHANGE' },
        ]);
      });

      it('RN0036 - cupom promocional maior que a compra não gera cupom de troca', async () => {
        couponService.resolveForOrder.mockResolvedValue([coupon('PROMO30', 'PROMOTIONAL', 30)]);

        // R$ 15,00 + R$ 10,00 de frete = R$ 25,00, menor que o cupom de R$ 30,00
        const order = await service.create(CUSTOMER_ID, buildDto({
          items: [{ bookId: 3, quantity: 1 }],
          couponCodes: ['PROMO30'], cardPayments: [],
        }));

        expect(order.payments).toEqual([
          { method: 'COUPON', amount: 25, couponCode: 'PROMO30', couponType: 'PROMOTIONAL' },
        ]);
        expect(couponService.generateExchangeCoupon).not.toHaveBeenCalled();
        expect(order.generatedCoupon).toBeNull();
      });

      it('RN0036 - com promocional e troca, o promocional é abatido primeiro e só a sobra da troca vira cupom', async () => {
        // Total R$ 100,00: PROMO30 cobre 30, a troca de 80 cobre 70 e sobram 10
        couponService.resolveForOrder.mockResolvedValue([
          coupon('TROCA-A', 'EXCHANGE', 80), coupon('PROMO30', 'PROMOTIONAL', 30),
        ]);

        const order = await service.create(CUSTOMER_ID, buildDto({ couponCodes: ['TROCA-A', 'PROMO30'], cardPayments: [] }));

        expect(order.payments).toEqual([
          { method: 'COUPON', amount: 30, couponCode: 'PROMO30', couponType: 'PROMOTIONAL' },
          { method: 'COUPON', amount: 70, couponCode: 'TROCA-A', couponType: 'EXCHANGE' },
        ]);
        expect(couponService.generateExchangeCoupon).toHaveBeenCalledWith(manager, CUSTOMER_ID, 10);
      });

      it('RN0036 - recusa cupom desnecessário (os demais já cobrem a compra)', async () => {
        couponService.resolveForOrder.mockResolvedValue([
          coupon('TROCA-A', 'EXCHANGE', 100), coupon('TROCA-B', 'EXCHANGE', 20),
        ]);

        await expect(service.create(CUSTOMER_ID, buildDto({ couponCodes: ['TROCA-A', 'TROCA-B'], cardPayments: [] })))
          .rejects.toThrow('Há cupons desnecessários: os demais já cobrem o valor da compra');
      });

      it('RN0036 - aceita vários cupons quando todos são necessários', async () => {
        couponService.resolveForOrder.mockResolvedValue([
          coupon('TROCA-A', 'EXCHANGE', 80), coupon('TROCA-B', 'EXCHANGE', 30),
        ]);

        const order = await service.create(CUSTOMER_ID, buildDto({ couponCodes: ['TROCA-A', 'TROCA-B'], cardPayments: [] }));

        expect(order.payments).toEqual([
          { method: 'COUPON', amount: 80, couponCode: 'TROCA-A', couponType: 'EXCHANGE' },
          { method: 'COUPON', amount: 20, couponCode: 'TROCA-B', couponType: 'EXCHANGE' },
        ]);
        expect(order.generatedCoupon).toEqual({ code: 'TROCA-123', value: 10 });
      });

      it('repassa erros de validação do cupom (ex.: cupom já utilizado)', async () => {
        couponService.resolveForOrder.mockRejectedValue(new BadRequestException('Cupom TROCA-A já foi utilizado'));

        await expect(service.create(CUSTOMER_ID, buildDto({ couponCodes: ['TROCA-A'] })))
          .rejects.toThrow('Cupom TROCA-A já foi utilizado');
        expect(manager.save).not.toHaveBeenCalled();
      });
    });
  });

  describe('findAll (pedidos do cliente)', () => {

    it('lista os pedidos do cliente, mais recentes primeiro', async () => {
      orderRepository.find.mockResolvedValue([{ id: 2 }, { id: 1 }]);

      await expect(service.findAll(CUSTOMER_ID)).resolves.toEqual([{ id: 2 }, { id: 1 }]);
      expect(orderRepository.find).toHaveBeenCalledWith({
        where: { customer: { id: CUSTOMER_ID } },
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('findOne (detalhe do pedido)', () => {

    it('retorna o pedido do cliente', async () => {
      orderRepository.findOne.mockResolvedValue({ id: 10 });

      await expect(service.findOne(CUSTOMER_ID, 10)).resolves.toEqual({ id: 10 });
    });

    it('lança NotFound quando o pedido não existe ou é de outro cliente', async () => {
      orderRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(CUSTOMER_ID, 10)).rejects.toThrow('Pedido não encontrado');
    });
  });

  describe('Administrador', () => {

    // Compra de R$ 100,00: R$ 30,00 em cupom de troca + R$ 70,00 no cartão
    function placedOrder(overrides: Partial<Order> = {}): Order {
      return {
        id: 10, status: OrderStatus.PROCESSING, statusReason: null, subtotal: 80, freight: 20, total: 100,
        items: [{ bookId: 1, title: 'Dom Casmurro', unitPrice: 40, quantity: 2 }],
        payments: [
          { method: 'COUPON', amount: 30, couponCode: 'TROCA-A', couponType: 'EXCHANGE' },
          { method: 'CREDIT_CARD', amount: 70, brand: 'Visa', lastFourDigits: '1111' },
        ],
        generatedCouponCode: null,
        customer: { id: CUSTOMER_ID, name: 'Maria', email: 'maria@teste.com', passwordHash: 'hash' },
        createdAt: new Date('2026-10-16'),
        ...overrides,
      } as Order;
    }

    describe('validatePayment (RN0037 / RN0038)', () => {

      it('aprova a compra quando cupons e cartões são válidos', async () => {
        manager.findOne.mockResolvedValue(placedOrder());

        const order = await service.validatePayment(10);

        expect(order.status).toBe(OrderStatus.APPROVED);
        expect(order.statusReason).toBeNull();
        expect(manager.update).toHaveBeenCalledWith(
          Order, { id: 10, status: OrderStatus.PROCESSING }, { status: OrderStatus.APPROVED, statusReason: null },
        );
        expect(couponService.releaseForRejectedOrder).not.toHaveBeenCalled();
        // RF0053 - baixa no estoque na aprovação
        expect(stockService.deductForApprovedOrder).toHaveBeenCalledWith(manager, placedOrder().items);
      });

      it('reprova quando a operadora recusa o cartão e devolve os cupons', async () => {
        const rejected = placedOrder({
          payments: [{ method: 'CREDIT_CARD', amount: 100, brand: 'Visa', lastFourDigits: '0000' }],
        });
        manager.findOne.mockResolvedValue(rejected);

        const order = await service.validatePayment(10);

        expect(order.status).toBe(OrderStatus.REJECTED);
        expect(order.statusReason).toBe('Cartão final 0000 recusado pela operadora');
        expect(couponService.releaseForRejectedOrder).toHaveBeenCalledWith(manager, rejected);
        // RN0028 - compra reprovada não dá baixa no estoque
        expect(stockService.deductForApprovedOrder).not.toHaveBeenCalled();
      });

      it('reprova quando algum cupom não é válido, reunindo todos os motivos', async () => {
        manager.findOne.mockResolvedValue(placedOrder({
          payments: [
            { method: 'COUPON', amount: 30, couponCode: 'TROCA-A', couponType: 'EXCHANGE' },
            { method: 'CREDIT_CARD', amount: 70, brand: 'Visa', lastFourDigits: '0000' },
          ],
        }));
        couponService.validateOrderCoupons.mockResolvedValue(['Cupom TROCA-A estava vencido na data da compra']);

        const order = await service.validatePayment(10);

        expect(order.status).toBe(OrderStatus.REJECTED);
        expect(order.statusReason).toBe(
          'Cupom TROCA-A estava vencido na data da compra; Cartão final 0000 recusado pela operadora',
        );
      });

      it('só valida compras EM PROCESSAMENTO', async () => {
        manager.findOne.mockResolvedValue(placedOrder({ status: OrderStatus.APPROVED }));

        await expect(service.validatePayment(10)).rejects.toThrow(
          'Não é possível validar o pagamento: o status atual é APROVADA e deveria ser EM PROCESSAMENTO',
        );
      });

      it('recusa quando outra operação alterou o pedido ao mesmo tempo', async () => {
        manager.findOne.mockResolvedValue(placedOrder());
        manager.update.mockResolvedValue({ affected: 0 });

        await expect(service.validatePayment(10)).rejects.toThrow(ConflictException);
      });

      it('pedido inexistente → NotFound', async () => {
        manager.findOne.mockResolvedValue(null);

        await expect(service.validatePayment(10)).rejects.toThrow(NotFoundException);
      });

      it('não expõe dados sensíveis do cliente', async () => {
        manager.findOne.mockResolvedValue(placedOrder());

        const order = await service.validatePayment(10);

        expect(order.customer).toEqual({ id: CUSTOMER_ID, name: 'Maria', email: 'maria@teste.com' });
      });
    });

    describe('dispatch (RF0039 / RN0039)', () => {

      it('despacha compra APROVADA: EM TRANSPORTE', async () => {
        orderRepository.findOne.mockResolvedValue(placedOrder({ status: OrderStatus.APPROVED }));

        const order = await service.dispatch(10);

        expect(order.status).toBe(OrderStatus.IN_TRANSIT);
        expect(orderRepository.manager.update).toHaveBeenCalledWith(
          Order, { id: 10, status: OrderStatus.APPROVED }, { status: OrderStatus.IN_TRANSIT },
        );
      });

      it('não despacha compra que ainda não foi aprovada', async () => {
        orderRepository.findOne.mockResolvedValue(placedOrder());

        await expect(service.dispatch(10)).rejects.toThrow(
          'Não é possível despachar: o status atual é EM PROCESSAMENTO e deveria ser APROVADA',
        );
      });

      it('não despacha compra REPROVADA', async () => {
        orderRepository.findOne.mockResolvedValue(placedOrder({ status: OrderStatus.REJECTED }));

        await expect(service.dispatch(10)).rejects.toThrow(BadRequestException);
      });
    });

    describe('deliver (RF0040 / RN0040)', () => {

      it('confirma entrega de compra EM TRANSPORTE: ENTREGUE', async () => {
        orderRepository.findOne.mockResolvedValue(placedOrder({ status: OrderStatus.IN_TRANSIT }));

        await expect(service.deliver(10)).resolves.toMatchObject({ status: OrderStatus.DELIVERED });
      });

      it('não confirma entrega de compra que não foi despachada', async () => {
        orderRepository.findOne.mockResolvedValue(placedOrder({ status: OrderStatus.APPROVED }));

        await expect(service.deliver(10)).rejects.toThrow(
          'Não é possível confirmar a entrega: o status atual é APROVADA e deveria ser EM TRANSPORTE',
        );
      });

      it('pedido inexistente → NotFound', async () => {
        orderRepository.findOne.mockResolvedValue(null);

        await expect(service.deliver(10)).rejects.toThrow('Pedido não encontrado');
      });
    });

    describe('findAllForAdmin', () => {

      it('filtra por status e devolve só a identificação do cliente', async () => {
        orderRepository.find.mockResolvedValue([placedOrder({ status: OrderStatus.APPROVED })]);

        const orders = await service.findAllForAdmin(OrderStatus.APPROVED);

        expect(orderRepository.find).toHaveBeenCalledWith(expect.objectContaining({
          where: { status: OrderStatus.APPROVED },
        }));
        expect(orders[0].customer).toEqual({ id: CUSTOMER_ID, name: 'Maria', email: 'maria@teste.com' });
      });

      it('sem filtro, lista todas as compras', async () => {
        orderRepository.find.mockResolvedValue([]);

        await service.findAllForAdmin();

        expect(orderRepository.find).toHaveBeenCalledWith(expect.objectContaining({ where: {} }));
      });
    });
  });
});
