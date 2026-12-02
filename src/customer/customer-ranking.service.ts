import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './customer.entity';
import { Order } from '../order/order.entity';
import { EFFECTIVE_PURCHASE_STATUSES } from '../order/order-status';
import { buildRanking, CustomerPurchaseSummary, CustomerRanking } from './customer-ranking';

/** Ranking do cliente (RN0027), calculado a partir das compras efetivadas registradas no banco. */
@Injectable()
export class CustomerRankingService {

  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  /** Ranking de todos os clientes ativos, do primeiro ao último colocado. */
  async list(): Promise<(CustomerRanking & { name: string; email: string })[]> {
    const [customers, summaries] = await Promise.all([
      this.customerRepository.find({ where: { isActive: true }, select: { id: true, name: true, email: true } }),
      this.purchaseSummaries(),
    ]);
    const byId = new Map(customers.map(customer => [customer.id, customer]));
    return buildRanking(customers.map(customer => customer.id), summaries)
      .map(ranking => ({ ...ranking, name: byId.get(ranking.customerId)!.name, email: byId.get(ranking.customerId)!.email }));
  }

  /** Ranking de um cliente ativo. */
  async forCustomer(customerId: number): Promise<CustomerRanking> {
    const ranking = (await this.list()).find(item => item.customerId === customerId);
    if (!ranking) throw new NotFoundException('Cliente não encontrado ou inativo');
    const { name, email, ...rest } = ranking;
    return rest;
  }

  /** Valor gasto e quantidade de compras efetivadas de cada cliente (uma consulta agrupada). */
  private async purchaseSummaries(): Promise<CustomerPurchaseSummary[]> {
    const rows = await this.orderRepository
      .createQueryBuilder('o')
      .select('o."customerId"', 'customerId')
      .addSelect('SUM(o.total)', 'totalSpent')
      .addSelect('COUNT(*)', 'purchases')
      .where('o.status IN (:...statuses)', { statuses: EFFECTIVE_PURCHASE_STATUSES })
      .groupBy('o."customerId"')
      .getRawMany<{ customerId: number; totalSpent: string; purchases: string }>();
    return rows.map(row => ({ customerId: Number(row.customerId), totalSpent: Number(row.totalSpent), purchases: Number(row.purchases) }));
  }
}
