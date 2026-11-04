import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Customer } from '../customer/customer.entity';
import { Order, OrderItemSnapshot } from '../order/order.entity';
import { OrderStatus } from '../order/order-status';
import { decimalTransformer } from '../common/decimal.transformer';

// RN0041 - pedido de troca gerado para os itens selecionados de uma compra
@Entity('exchange_requests')
export class ExchangeRequest {

  @PrimaryGeneratedColumn()
  id: number;

  // EM TROCA -> TROCA AUTORIZADA -> TROCADO
  @Column({ type: 'varchar', default: OrderStatus.IN_EXCHANGE })
  status: OrderStatus;

  // Troca de toda a compra (devolução): a própria compra acompanha o status da troca
  @Column({ default: false })
  wholeOrder: boolean;

  // Itens trocados, com o preço pago na compra
  @Column('jsonb')
  items: OrderItemSnapshot[];

  // Valor do cupom de troca a ser gerado (soma dos itens trocados)
  @Column('decimal', { precision: 10, scale: 2, transformer: decimalTransformer })
  value: number;

  @Column({ type: 'varchar', nullable: true })
  reason: string | null;

  // RF0044 - informado pelo administrador ao confirmar o recebimento
  @Column({ type: 'boolean', nullable: true })
  returnToStock: boolean | null;

  // RF0045 - cupom de troca gerado no recebimento dos itens
  @Column({ type: 'varchar', nullable: true })
  generatedCouponCode: string | null;

  @Column()
  orderId: number;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column()
  customerId: number;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'customerId' })
  customer: Customer;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

}
