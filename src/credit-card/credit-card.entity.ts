import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Customer } from '../customer/customer.entity';

@Entity('credit_cards')
export class CreditCard {

  @PrimaryGeneratedColumn()
  id: number;

  //Número do cartão
  @Column()
  token: string;

  // Últimos 4 dígitos 
  @Column({ length: 4 })
  lastFourDigits: string;

  // Bandeira do cartão
  @Column()
  brand: string;

  // Nome impresso no cartão
  @Column()
  holderName: string;

  // Mês de expiração
  @Column({ length: 2 })
  expirationMonth: string;

  // Ano de expiração
  @Column({ length: 4 })
  expirationYear: string;

  //Cartão preferencial
  @Column({ default: false })
  isPreferred: boolean;

  // Relacionamento com Customer
  @ManyToOne(() => Customer, (customer) => customer.creditCards)
  customer: Customer;

}
