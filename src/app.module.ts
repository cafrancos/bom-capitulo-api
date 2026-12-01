import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerModule } from './customer/customer.module';
import { AddressModule } from './address/address.module';
import { PhoneModule } from './phone/phone.module';
import { CreditCardModule } from './credit-card/credit-card.module';
import { CouponModule } from './coupon/coupon.module';
import { OrderModule } from './order/order.module';
import { ExchangeModule } from './exchange/exchange.module';
import { NotificationModule } from './notification/notification.module';
import { StockModule } from './stock/stock.module';
import { SettingsModule } from './settings/settings.module';
import { TransactionLogModule } from './transaction-log/transaction-log.module';
import { AuthModule } from './auth/auth.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { BookModule } from './book/book.module';
import { ChatbotModule } from './chatbot/chatbot.module';
import { DATABASE_SESSION_OPTIONS } from './common/database-timezone';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST'),
        port: parseInt(config.get('DB_PORT') ?? '5432'),
        username: config.get('DB_USER'),
        password: config.get('DB_PASS'),
        database: config.get('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true,
        // Sessão do banco sempre em UTC (ver common/database-timezone.ts)
        extra: { options: DATABASE_SESSION_OPTIONS },
      }),
      inject: [ConfigService],
    }),
    CustomerModule,
    AddressModule,
    PhoneModule,
    CreditCardModule,
    CouponModule,
    OrderModule,
    ExchangeModule,
    NotificationModule,
    StockModule,
    SettingsModule,
    TransactionLogModule,
    AuthModule,
    AnalyticsModule,
    BookModule,
    ChatbotModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
