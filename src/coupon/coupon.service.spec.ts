import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { CouponService } from './coupon.service';
import { Coupon } from './coupon.entity';
import { CustomerService } from '../customer/customer.service';
import { Order } from '../order/order.entity';

const CUSTOMER_ID = 1;
const YESTERDAY = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
const NEXT_YEAR = `${new Date().getFullYear() + 1}-12-31`;

function coupon(overrides: Partial<Coupon>): Coupon {
  return {
    id: 1, code: 'CUPOM', type: 'EXCHANGE', value: 10, isUsed: false,
    expirationDate: null, customer: { id: CUSTOMER_ID } as any, createdAt: new Date(),
    ...overrides,
  };
}

describe('CouponService', () => {
  let service: CouponService;
  let couponRepository: { findOne: jest.Mock; find: jest.Mock; save: jest.Mock; create: jest.Mock };
  let customerService: { findOne: jest.Mock };
  let manager: { findOne: jest.Mock; save: jest.Mock; create: jest.Mock };

  beforeEach(async () => {
    couponRepository = {
      findOne: jest.fn().mockResolvedValue(null),
      find: jest.fn().mockResolvedValue([]),
      create: jest.fn(data => data),
      save: jest.fn(async data => data),
    };
    customerService = { findOne: jest.fn().mockResolvedValue({ id: CUSTOMER_ID }) };
    manager = {
      findOne: jest.fn(),
      create: jest.fn((_entity, data) => data),
      save: jest.fn(async data => data),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CouponService,
        { provide: getRepositoryToken(Coupon), useValue: couponRepository },
        { provide: CustomerService, useValue: customerService },
      ],
    }).compile();

    service = module.get<CouponService>(CouponService);
  });

  describe('onModuleInit (cupons promocionais)', () => {

    it('cadastra apenas os cupons promocionais que ainda não existem', async () => {
      couponRepository.findOne.mockImplementation(async ({ where }) =>
        where.code === 'PROMO10' ? coupon({ code: 'PROMO10' }) : null,
      );

      await service.onModuleInit();

      const created = couponRepository.save.mock.calls.map(([data]) => data.code);
      expect(created).toEqual(['PROMO15', 'PROMO30']);
    });
  });

  describe('findPromotional', () => {

    it('retorna o cupom promocional válido', async () => {
      couponRepository.findOne.mockResolvedValue(coupon({ code: 'PROMO10', type: 'PROMOTIONAL' }));

      await expect(service.findPromotional('PROMO10')).resolves.toMatchObject({ code: 'PROMO10' });
    });

    it('lança NotFound para código inexistente', async () => {
      await expect(service.findPromotional('NAOEXISTE')).rejects.toThrow(NotFoundException);
    });

    it('recusa cupom vencido', async () => {
      couponRepository.findOne.mockResolvedValue(coupon({ code: 'VELHO', type: 'PROMOTIONAL', expirationDate: YESTERDAY }));

      await expect(service.findPromotional('VELHO')).rejects.toThrow('Cupom VELHO está vencido');
    });
  });

  describe('findAvailableExchange', () => {

    it('lista só os cupons de troca não vencidos do cliente', async () => {
      couponRepository.find.mockResolvedValue([
        coupon({ code: 'VALIDO', expirationDate: NEXT_YEAR }),
        coupon({ code: 'SEM-VALIDADE' }),
        coupon({ code: 'VENCIDO', expirationDate: YESTERDAY }),
      ]);

      const coupons = await service.findAvailableExchange(CUSTOMER_ID);

      expect(coupons.map(c => c.code)).toEqual(['VALIDO', 'SEM-VALIDADE']);
      expect(couponRepository.find).toHaveBeenCalledWith(expect.objectContaining({
        where: { type: 'EXCHANGE', isUsed: false, customer: { id: CUSTOMER_ID } },
      }));
    });
  });

  describe('createExchange', () => {

    it('cria cupom de troca vinculado ao cliente', async () => {
      const created = await service.createExchange(CUSTOMER_ID, { code: 'TROCA-1', value: 25 });

      expect(created).toMatchObject({ code: 'TROCA-1', value: 25, type: 'EXCHANGE', expirationDate: null });
    });

    it('recusa código já existente', async () => {
      couponRepository.findOne.mockResolvedValue(coupon({ code: 'TROCA-1' }));

      await expect(service.createExchange(CUSTOMER_ID, { code: 'TROCA-1', value: 25 }))
        .rejects.toThrow(ConflictException);
    });
  });

  describe('resolveForOrder (RF0037 - validação dos cupons na compra)', () => {

    function resolve(codes: string[]) {
      return service.resolveForOrder(manager as unknown as EntityManager, CUSTOMER_ID, codes);
    }

    it('retorna os cupons válidos na ordem informada', async () => {
      manager.findOne.mockImplementation(async (_entity, { where }) =>
        where.code === 'PROMO10'
          ? coupon({ code: 'PROMO10', type: 'PROMOTIONAL', customer: null })
          : coupon({ code: where.code }),
      );

      const coupons = await resolve(['PROMO10', 'TROCA-A']);

      expect(coupons.map(c => c.code)).toEqual(['PROMO10', 'TROCA-A']);
    });

    it('sem códigos, não consulta o banco', async () => {
      await expect(resolve([])).resolves.toEqual([]);
      expect(manager.findOne).not.toHaveBeenCalled();
    });

    it('recusa o mesmo cupom informado duas vezes', async () => {
      await expect(resolve(['TROCA-A', 'TROCA-A'])).rejects.toThrow('O mesmo cupom foi informado mais de uma vez');
    });

    it('recusa cupom inexistente', async () => {
      manager.findOne.mockResolvedValue(null);

      await expect(resolve(['XPTO'])).rejects.toThrow('Cupom XPTO não encontrado');
    });

    it('recusa cupom vencido', async () => {
      manager.findOne.mockResolvedValue(coupon({ code: 'TROCA-A', expirationDate: YESTERDAY }));

      await expect(resolve(['TROCA-A'])).rejects.toThrow('Cupom TROCA-A está vencido');
    });

    it('recusa cupom de troca de outro cliente', async () => {
      manager.findOne.mockResolvedValue(coupon({ code: 'TROCA-A', customer: { id: 2 } as any }));

      await expect(resolve(['TROCA-A'])).rejects.toThrow('Cupom TROCA-A não pertence a este cliente');
    });

    it('recusa cupom de troca já utilizado', async () => {
      manager.findOne.mockResolvedValue(coupon({ code: 'TROCA-A', isUsed: true }));

      await expect(resolve(['TROCA-A'])).rejects.toThrow(BadRequestException);
      await expect(resolve(['TROCA-A'])).rejects.toThrow('Cupom TROCA-A já foi utilizado');
    });
  });

  describe('generateExchangeCoupon (RN0036 / RF0045)', () => {

    it('gera cupom de troca para o cliente com o valor informado', async () => {
      const generated = await service.generateExchangeCoupon(manager as unknown as EntityManager, CUSTOMER_ID, 30);

      expect(generated).toMatchObject({ type: 'EXCHANGE', value: 30, customer: { id: CUSTOMER_ID } });
      expect(generated.code).toMatch(/^TROCA-[0-9A-F]{8}$/);
    });

    it('gera códigos diferentes a cada cupom', async () => {
      const first = await service.generateExchangeCoupon(manager as unknown as EntityManager, CUSTOMER_ID, 10);
      const second = await service.generateExchangeCoupon(manager as unknown as EntityManager, CUSTOMER_ID, 10);

      expect(first.code).not.toBe(second.code);
    });
  });

  describe('validateOrderCoupons (RN0037 - validade e veracidade na validação do pagamento)', () => {

    function orderWith(payments: Order['payments'], generatedCouponCode: string | null = null): Order {
      return {
        id: 10, createdAt: new Date('2026-10-10T12:00:00Z'), customer: { id: CUSTOMER_ID },
        payments, generatedCouponCode,
      } as Order;
    }
    const exchangePayment = { method: 'COUPON' as const, amount: 30, couponCode: 'TROCA-A', couponType: 'EXCHANGE' as const };

    function validateCoupons(order: Order) {
      return service.validateOrderCoupons(manager as unknown as EntityManager, order);
    }

    it('aprova cupons existentes, do cliente e válidos na data da compra', async () => {
      manager.findOne.mockResolvedValue(coupon({ code: 'TROCA-A', isUsed: true, expirationDate: '2026-10-10' }));

      await expect(validateCoupons(orderWith([exchangePayment]))).resolves.toEqual([]);
    });

    it('ignora pagamentos com cartão', async () => {
      await expect(validateCoupons(orderWith([{ method: 'CREDIT_CARD', amount: 50 }]))).resolves.toEqual([]);
      expect(manager.findOne).not.toHaveBeenCalled();
    });

    it('recusa cupom que não existe', async () => {
      manager.findOne.mockResolvedValue(null);

      await expect(validateCoupons(orderWith([exchangePayment]))).resolves.toEqual(['Cupom TROCA-A inválido']);
    });

    it('recusa cupom vencido na data da compra', async () => {
      manager.findOne.mockResolvedValue(coupon({ code: 'TROCA-A', expirationDate: '2026-10-09' }));

      await expect(validateCoupons(orderWith([exchangePayment])))
        .resolves.toEqual(['Cupom TROCA-A estava vencido na data da compra']);
    });

    it('recusa cupom de troca de outro cliente', async () => {
      manager.findOne.mockResolvedValue(coupon({ code: 'TROCA-A', customer: { id: 2 } as any }));

      await expect(validateCoupons(orderWith([exchangePayment])))
        .resolves.toEqual(['Cupom TROCA-A não pertence ao cliente da compra']);
    });
  });

  describe('releaseForRejectedOrder (compra reprovada)', () => {

    it('libera os cupons de troca usados e cancela o cupom de troco gerado', async () => {
      const update = jest.fn();
      const order = {
        payments: [
          { method: 'COUPON', amount: 30, couponCode: 'TROCA-A', couponType: 'EXCHANGE' },
          { method: 'COUPON', amount: 10, couponCode: 'PROMO10', couponType: 'PROMOTIONAL' },
          { method: 'CREDIT_CARD', amount: 60 },
        ],
        generatedCouponCode: 'TROCA-TROCO',
      } as Order;

      await service.releaseForRejectedOrder({ update } as unknown as EntityManager, order);

      expect(update).toHaveBeenCalledTimes(2);
      expect(update).toHaveBeenCalledWith(Coupon, { code: 'TROCA-A' }, { isUsed: false });
      expect(update).toHaveBeenCalledWith(Coupon, { code: 'TROCA-TROCO', isUsed: false }, { isUsed: true });
    });
  });
});
