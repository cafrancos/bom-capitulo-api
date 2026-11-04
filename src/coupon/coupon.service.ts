import { randomUUID } from 'crypto';
import { Injectable, OnModuleInit, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Coupon } from './coupon.entity';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { CustomerService } from '../customer/customer.service';
import { Order } from '../order/order.entity';

//  cupons promocionais 
const PROMOTIONAL_SEED = [
  { code: 'PROMO10', value: 10 },
  { code: 'PROMO15', value: 15 },
  { code: 'PROMO30', value: 30 },
];

@Injectable()
export class CouponService implements OnModuleInit {

  constructor(
    @InjectRepository(Coupon)
    private couponRepository: Repository<Coupon>,
    private customerService: CustomerService,
  ) {}

  async onModuleInit() {
    for (const seed of PROMOTIONAL_SEED) {
      const exists = await this.couponRepository.findOne({ where: { code: seed.code } });
      if (!exists) {
        await this.couponRepository.save(
          this.couponRepository.create({ ...seed, type: 'PROMOTIONAL', expirationDate: null, customer: null }),
        );
      }
    }
  }

  // Valida um cupom promocional pelo código 
  async findPromotional(code: string): Promise<Coupon> {
    const coupon = await this.couponRepository.findOne({ where: { code, type: 'PROMOTIONAL' } });
    if (!coupon) {
      throw new NotFoundException('Cupom promocional não encontrado');
    }
    this.assertNotExpired(coupon);
    return coupon;
  }

  // Cupons de troca disponíveis do cliente
  async findAvailableExchange(customerId: number): Promise<Coupon[]> {
    await this.customerService.findOne(customerId);
    const coupons = await this.couponRepository.find({
      where: { type: 'EXCHANGE', isUsed: false, customer: { id: customerId } },
      order: { createdAt: 'ASC' },
    });
    return coupons.filter(coupon => !this.isExpired(coupon));
  }

  // Cria um cupom de troca para o cliente
  async createExchange(customerId: number, dto: CreateCouponDto): Promise<Coupon> {
    const customer = await this.customerService.findOne(customerId);
    const exists = await this.couponRepository.findOne({ where: { code: dto.code } });
    if (exists) {
      throw new ConflictException('Já existe um cupom com este código');
    }
    return this.couponRepository.save(
      this.couponRepository.create({
        code: dto.code,
        value: dto.value,
        type: 'EXCHANGE',
        expirationDate: dto.expirationDate ?? null,
        customer,
      }),
    );
  }

  //validando existência, dono, uso e validade.
 
  async resolveForOrder(manager: EntityManager, customerId: number, codes: string[]): Promise<Coupon[]> {
    if (new Set(codes).size !== codes.length) {
      throw new BadRequestException('O mesmo cupom foi informado mais de uma vez');
    }

    const coupons: Coupon[] = [];
    for (const code of codes) {
      const coupon = await manager.findOne(Coupon, { where: { code }, relations: { customer: true } });
      if (!coupon) {
        throw new BadRequestException(`Cupom ${code} não encontrado`);
      }
      this.assertNotExpired(coupon);
      if (coupon.type === 'EXCHANGE') {
        if (coupon.customer?.id !== customerId) {
          throw new BadRequestException(`Cupom ${code} não pertence a este cliente`);
        }
        if (coupon.isUsed) {
          throw new BadRequestException(`Cupom ${code} já foi utilizado`);
        }
      }
      coupons.push(coupon);
    }
    return coupons;
  }

  // revalida a validade e veracidade dos cupons usados numa compra.
  // Devolve os motivos de recusa 
  async validateOrderCoupons(manager: EntityManager, order: Order): Promise<string[]> {
    const purchaseDate = new Date(order.createdAt).toISOString().slice(0, 10);
    const problems: string[] = [];

    for (const payment of order.payments.filter(p => p.method === 'COUPON')) {
      const coupon = await manager.findOne(Coupon, {
        where: { code: payment.couponCode },
        relations: { customer: true },
      });
      if (!coupon || coupon.type !== payment.couponType) {
        problems.push(`Cupom ${payment.couponCode} inválido`);
      } else if (coupon.expirationDate && coupon.expirationDate < purchaseDate) {
        problems.push(`Cupom ${payment.couponCode} estava vencido na data da compra`);
      } else if (coupon.type === 'EXCHANGE' && coupon.customer?.id !== order.customer.id) {
        problems.push(`Cupom ${payment.couponCode} não pertence ao cliente da compra`);
      }
    }
    return problems;
  }

  // Compra reprovada: os cupons de troca usados voltam a ficar disponíveis
  //cupom de troco gerado na compra é cancelado
  async releaseForRejectedOrder(manager: EntityManager, order: Order): Promise<void> {
    const exchangeCodes = order.payments
      .filter(p => p.method === 'COUPON' && p.couponType === 'EXCHANGE')
      .map(p => p.couponCode);
    for (const code of exchangeCodes) {
      await manager.update(Coupon, { code }, { isUsed: false });
    }
    if (order.generatedCouponCode) {
      await manager.update(Coupon, { code: order.generatedCouponCode, isUsed: false }, { isUsed: true });
    }
  }

  // Gera um cupom de troca para o cliente: troco de cupons ou itens trocados 
  async generateExchangeCoupon(manager: EntityManager, customerId: number, value: number): Promise<Coupon> {
    const code = `TROCA-${randomUUID().slice(0, 8).toUpperCase()}`;
    return manager.save(
      manager.create(Coupon, {
        code,
        value,
        type: 'EXCHANGE',
        expirationDate: null,
        customer: { id: customerId },
      }),
    );
  }

  private isExpired(coupon: Coupon): boolean {
    if (!coupon.expirationDate) return false;
    const today = new Date().toISOString().slice(0, 10);
    return coupon.expirationDate < today;
  }

  private assertNotExpired(coupon: Coupon) {
    if (this.isExpired(coupon)) {
      throw new BadRequestException(`Cupom ${coupon.code} está vencido`);
    }
  }

}
