import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Address } from '../address/address.entity';
import { Phone } from '../phone/phone.entity';
import { CreditCard } from '../credit-card/credit-card.entity';


@Entity('customers')
export class Customer {

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  cpf: string;

  @Column({ nullable: true })
  gender: string;

  @Column({ nullable: true })
  birthDate: Date;

  @Column()
  passwordHash: string;

  @Column({ default: true })
  isActive: boolean;
  
  @OneToMany(() => Address, (address) => address.customer)
  addresses: Address[];

  @OneToMany(() => Phone, (phone) => phone.customer)
  phones: Phone[];

  @OneToMany(() => CreditCard, (creditCard) => creditCard.customer)
  creditCards: CreditCard[];





}
