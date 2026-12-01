import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Stock } from './stock.entity';
import { CartItem } from './cart-item.entity';
import { StockService } from './stock.service';
import { CartService } from './cart.service';
import { StockController, AdminStockController } from './stock.controller';
import { CartController } from './cart.controller';
import { CustomerModule } from '../customer/customer.module';
import { SettingsModule } from '../settings/settings.module';
import { BookModule } from '../book/book.module';
import { StockEntry } from './stock-entry.entity';
import { Book } from '../book/book.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Stock, CartItem, StockEntry, Book]),
    CustomerModule,
    SettingsModule,
    BookModule,
  ],
  controllers: [StockController, AdminStockController, CartController],
  providers: [StockService, CartService],
  exports: [StockService],
})
export class StockModule {}
