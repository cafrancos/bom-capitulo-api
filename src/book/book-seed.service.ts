import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { Book } from './book.entity';
import { BookService } from './book.service';
import { Author } from './domain/author.entity';
import { Category } from './domain/category.entity';
import { Publisher } from './domain/publisher.entity';
import { PricingGroup } from './domain/pricing-group.entity';
import { Supplier } from './domain/supplier.entity';
import { BookStatusCategory } from './domain/book-status-category.entity';
import { Stock } from '../stock/stock.entity';
import { StockEntry } from '../stock/stock-entry.entity';
import {
  ACTIVATION_CATEGORIES, BOOK_SEED, CATEGORIES, INACTIVATION_CATEGORIES, PRICING_GROUPS, SUPPLIERS,
} from './book-catalog';

export interface SeedSummary {
  domains: number;   // registros de domínio criados
  booksCreated: number;
  booksCompleted: number;  // livros antigos que ganharam autor, editora, categorias e grupo
  entriesCreated: number;
}

// RNF0013 - script de implantação: insere os registros das tabelas de domínio e os livros iniciais.
// Pode ser executado várias vezes: só insere o que ainda não existe. Roda também ao subir a API,
// para o sistema nunca ficar sem os domínios (e pelo comando `npm run seed:livros`).
@Injectable()
export class BookSeedService implements OnModuleInit {

  private readonly logger = new Logger(BookSeedService.name);

  constructor(private dataSource: DataSource, private bookService: BookService) {}

  async onModuleInit() {
    const summary = await this.run();
    if (summary.domains + summary.booksCreated + summary.booksCompleted + summary.entriesCreated > 0) {
      this.logger.log(`Implantação do catálogo: ${JSON.stringify(summary)}`);
    }
  }

  run(): Promise<SeedSummary> {
    return this.dataSource.transaction(async manager => {
      const summary: SeedSummary = { domains: 0, booksCreated: 0, booksCompleted: 0, entriesCreated: 0 };
      const count = <T>(created: T | null): T | null => {
        if (created) summary.domains++;
        return created;
      };

      for (const group of PRICING_GROUPS) count(await this.insertIfMissing(manager, PricingGroup, { name: group.name }, group));
      for (const name of CATEGORIES) count(await this.insertIfMissing(manager, Category, { name }, { name }));
      for (const supplier of SUPPLIERS) count(await this.insertIfMissing(manager, Supplier, { name: supplier.name }, supplier));
      for (const name of INACTIVATION_CATEGORIES) {
        count(await this.insertIfMissing(manager, BookStatusCategory, { name, type: 'INACTIVATION' }, { name, type: 'INACTIVATION' }));
      }
      for (const name of ACTIVATION_CATEGORIES) {
        count(await this.insertIfMissing(manager, BookStatusCategory, { name, type: 'ACTIVATION' }, { name, type: 'ACTIVATION' }));
      }
      for (const seed of BOOK_SEED) {
        count(await this.insertIfMissing(manager, Author, { name: seed.author }, { name: seed.author }));
        count(await this.insertIfMissing(manager, Publisher, { name: seed.publisher }, { name: seed.publisher }));
      }

      for (const seed of BOOK_SEED) {
        const existing = await manager.findOne(Book, { where: { id: seed.id } });
        // Livro já completo: não mexe (o administrador pode ter alterado)
        if (existing?.author && existing.publisher && existing.pricingGroup && existing.categories.length > 0) {
          await this.seedEntries(manager, seed, summary);
          continue;
        }
        const book = existing ?? manager.create(Book, { id: seed.id, active: true, price: null, manualPrice: null, priceAuthorizedBy: null });
        Object.assign(book, {
          title: seed.title,
          year: seed.year,
          edition: seed.edition,
          isbn: seed.isbn,
          pageCount: seed.pageCount,
          synopsis: seed.synopsis,
          dimensions: seed.dimensions,
          barcode: seed.barcode,
          author: await manager.findOneByOrFail(Author, { name: seed.author }),
          publisher: await manager.findOneByOrFail(Publisher, { name: seed.publisher }),
          pricingGroup: await manager.findOneByOrFail(PricingGroup, { name: seed.pricingGroup }),
          categories: await Promise.all(seed.categories.map(name => manager.findOneByOrFail(Category, { name }))),
          mainCategory: seed.categories[0],
        });
        await manager.save(book);
        if (existing) summary.booksCompleted++;
        else summary.booksCreated++;
        // A posição de estoque dos 12 livros iniciais é criada pelo StockService (com as quantidades do front);
        // a dos demais começa com a soma das entradas de estoque do script
        if (seed.id > 12 && !(await manager.exists(Stock, { where: { bookId: seed.id } }))) {
          await manager.save(manager.create(Stock, {
            bookId: seed.id, title: seed.title, category: seed.categories[0],
            quantity: seed.entries.reduce((total, entry) => total + entry.quantity, 0),
          }));
        }
        await this.seedEntries(manager, seed, summary);
      }
      return summary;
    });
  }

  // Entradas de estoque iniciais (custo, fornecedor e data) de quem ainda não tem nenhuma; formam o valor de venda.
  // Registram o histórico de custos: a quantidade em estoque já é definida pelo estoque inicial.
  private async seedEntries(manager: EntityManager, seed: (typeof BOOK_SEED)[number], summary: SeedSummary): Promise<void> {
    if (!(await manager.exists(StockEntry, { where: { bookId: seed.id } }))) {
      for (const entry of seed.entries) {
        await manager.save(manager.create(StockEntry, {
          bookId: seed.id,
          quantity: entry.quantity,
          costValue: entry.costValue,
          supplier: await manager.findOneByOrFail(Supplier, { name: entry.supplier }),
          entryDate: entry.entryDate,
        }));
        summary.entriesCreated++;
      }
    }
    await this.bookService.recalculatePrice(manager, seed.id);
  }

  private async insertIfMissing<T extends object>(
    manager: EntityManager, entity: new () => T, where: Partial<T>, data: Partial<T>,
  ): Promise<T | null> {
    const repository = manager.getRepository(entity);
    if (await repository.exists({ where: where as never })) return null;
    return repository.save(repository.create(data as T));
  }

}
