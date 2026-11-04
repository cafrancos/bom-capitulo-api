import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Customer } from '../customer/customer.entity';

@Entity('addresses')
export class Address {

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  identifierName: string;

  @Column()
  residenceType: string;

  @Column()
  streetType: string;

  @Column()
  street: string;

  @Column()
  number: string;

  @Column({ nullable: true })
  complement: string;

  @Column()
  neighborhood: string;

  @Column()
  zipCode: string;

  @Column()
  city: string;

  @Column({ length: 2 })
  state: string;

  @Column()
  country: string;

  @Column({ nullable: true })
  notes: string;

  @ManyToOne(() => Customer, (customer) => customer.addresses)
  customer: Customer;

}
