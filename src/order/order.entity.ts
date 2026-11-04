import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Customer } from '../customer/customer.entity';
import { decimalTransformer } from '../common/decimal.transformer';
import { OrderStatus } from './order-status';

export interface OrderItemSnapshot {
  bookId: number;
  title: string;
  unitPrice: number;
  quantity: number;
}

export interface DeliveryAddressSnapshot {
  identifierName?: string;
  residenceType: string;
  streetType: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  zipCode: string;
  city: string;
  state: string;
  country: string;
  notes?: string;
}

export interface PaymentSnapshot {
  method: 'CREDIT_CARD' | 'COUPON';
  amount: number;
  creditCardId?: number;
  brand?: string;
  lastFourDigits?: string;
  couponCode?: string;
  couponType?: 'PROMOTIONAL' | 'EXCHANGE';
}

@Entity('orders')
export class Order {

  @PrimaryGeneratedColumn()
  id: number;

  //após a finalização o pedido fica EM PROCESSAMENTO (RF0038)
  @Column({ type: 'varchar', default: OrderStatus.PROCESSING })
  status: OrderStatus;

  // Motivo da reprovação na validação do pagamento (RN0038)
  @Column({ type: 'varchar', nullable: true })
  statusReason: string | null;

  @Column('decimal', { precision: 10, scale: 2, transformer: decimalTransformer })
  subtotal: number;

  @Column('decimal', { precision: 10, scale: 2, transformer: decimalTransformer })
  freight: number;

  @Column('decimal', { precision: 10, scale: 2, transformer: decimalTransformer })
  total: number;

  // Cópias no momento da compra: alterações futuras no cadastro não mudam o pedido
  @Column('jsonb')
  items: OrderItemSnapshot[];

  @Column('jsonb')
  deliveryAddress: DeliveryAddressSnapshot;

  @Column('jsonb')
  payments: PaymentSnapshot[];

  //cupom de troca gerado quando os cupons superam o valor da compra
  @Column({ type: 'varchar', nullable: true })
  generatedCouponCode: string | null;

  @ManyToOne(() => Customer)
  customer: Customer;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

}
