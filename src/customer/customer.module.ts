import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerController } from './customer.controller';
import { CustomerService } from './customer.service';
import { Customer } from './customer.entity';
import { Order } from '../order/order.entity';
import { CustomerRankingController } from './customer-ranking.controller';
import { CustomerRankingService } from './customer-ranking.service';

@Module({
  imports: [TypeOrmModule.forFeature([Customer, Order])],
  controllers: [CustomerController, CustomerRankingController],
  providers: [CustomerService, CustomerRankingService],
  exports: [CustomerService, CustomerRankingService],
})
export class CustomerModule {}
