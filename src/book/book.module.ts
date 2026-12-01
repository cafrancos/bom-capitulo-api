import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Book } from './book.entity';
import { BookStatusChange } from './book-status-change.entity';
import { Author } from './domain/author.entity';
import { Category } from './domain/category.entity';
import { Publisher } from './domain/publisher.entity';
import { PricingGroup } from './domain/pricing-group.entity';
import { Supplier } from './domain/supplier.entity';
import { BookStatusCategory } from './domain/book-status-category.entity';
import { Stock } from '../stock/stock.entity';
import { StockEntry } from '../stock/stock-entry.entity';
import { BookService } from './book.service';
import { BookSeedService } from './book-seed.service';
import { BookAutoInactivationJob } from './book-auto-inactivation.job';
import { AdminBookController, BookController } from './book.controller';
import { SettingsModule } from '../settings/settings.module';

// Cadastro de livros (RF0011 a RF0016) e tabelas de domínio (RNF0013)
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Book, BookStatusChange, Author, Category, Publisher, PricingGroup, Supplier, BookStatusCategory, Stock, StockEntry,
    ]),
    SettingsModule,
  ],
  controllers: [BookController, AdminBookController],
  providers: [BookService, BookSeedService, BookAutoInactivationJob],
  exports: [BookService, BookSeedService],
})
export class BookModule {}
