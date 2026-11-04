import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExchangeRequest } from './exchange-request.entity';
import { ExchangeService } from './exchange.service';
import { ExchangeController } from './exchange.controller';
import { AdminExchangeController } from './admin-exchange.controller';
import { Order } from '../order/order.entity';
import { CustomerModule } from '../customer/customer.module';
import { CouponModule } from '../coupon/coupon.module';
import { NotificationModule } from '../notification/notification.module';
import { StockModule } from '../stock/stock.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ExchangeRequest, Order]),
    CustomerModule,
    CouponModule,
    NotificationModule,
    StockModule,
  ],
  controllers: [ExchangeController, AdminExchangeController],
  providers: [ExchangeService],
})
export class ExchangeModule {}
