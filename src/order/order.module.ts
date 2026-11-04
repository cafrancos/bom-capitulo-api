import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './order.entity';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { AdminOrderController } from './admin-order.controller';
import { PaymentValidationJob } from './payment-validation.job';
import { CustomerModule } from '../customer/customer.module';
import { CouponModule } from '../coupon/coupon.module';
import { StockModule } from '../stock/stock.module';
import { SettingsModule } from '../settings/settings.module';
import { CreditCard } from '../credit-card/credit-card.entity';
import { Address } from '../address/address.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, CreditCard, Address]),
    CustomerModule,
    CouponModule,
    StockModule,
    SettingsModule,
  ],
  controllers: [OrderController, AdminOrderController],
  providers: [OrderService, PaymentValidationJob],
})
export class OrderModule {}
