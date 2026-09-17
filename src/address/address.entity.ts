 import { Column, ManyToOne } from 'typeorm';
import Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
 import { Customer } from '../customer/customer.entity';

 @Entity('addresses')
 export class Address { 
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    identifier: string;

    @Column()
    residenceType: string;

    @Column()
    StreetType: string;

    @Column()
    Street: string;

    @Column()
    number: string;

    @Column()
    neighborhood: string;

    @Column()
    zipCode: string;
    
    @Column()
    city: string;   

    @Column()
    state: string;  

    @Column()
    country: string;

    @Column({ nullable: true }) 
    notes: string;

    @ManyToOne(() => Customer, (customer) => customer.addresses)
    customer: Customer;


 }