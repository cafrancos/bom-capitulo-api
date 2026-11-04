import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Customer } from '../customer/customer.entity';
import { decimalTransformer } from '../common/decimal.transformer';

export type CouponType = 'PROMOTIONAL' | 'EXCHANGE';

@Entity('coupons')
export class Coupon {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;
  
  @Column()
  type: CouponType;

  @Column('decimal', { precision: 10, scale: 2, transformer: decimalTransformer })
  value: number;

  @Column({ default: false })
  isUsed: boolean;

  @Column({ type: 'date', nullable: true })
  expirationDate: string | null;

  @ManyToOne(() => Customer, { nullable: true })
  customer: Customer | null;

  @CreateDateColumn()
  createdAt: Date;

}
