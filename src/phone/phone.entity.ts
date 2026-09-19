import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Customer } from '../customer/customer.entity';

@Entity('phones')
export class Phone {

  @PrimaryGeneratedColumn()
  id: number;

  // RN0026 - Tipo do telefone (Celular, Residencial, Comercial)
  @Column()
  type: string;

  // RN0026 - DDD
  @Column({ length: 3 })
  areaCode: string;

  // RN0026 - Número
  @Column()
  number: string;

  // Relacionamento com Customer
  @ManyToOne(() => Customer, (customer) => customer.phones)
  customer: Customer;

}
