import {
  BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { Book } from './book.entity';
import { BookStatusChange } from './book-status-change.entity';
import { Author } from './domain/author.entity';
import { Category } from './domain/category.entity';
import { Publisher } from './domain/publisher.entity';
import { PricingGroup } from './domain/pricing-group.entity';
import { Supplier } from './domain/supplier.entity';
import { BookStatusCategory, BookStatusCategoryType, OUT_OF_MARKET } from './domain/book-status-category.entity';
import { Stock } from '../stock/stock.entity';
import { StockEntry } from '../stock/stock-entry.entity';
import { SettingsService } from '../settings/settings.service';
import { CatalogBook, orderedCategories, toCatalogBook } from './catalog-book';
import { salePrice } from './book-catalog';
import { FindBooksQueryDto } from './dto/find-books-query.dto';
import { AdminBooksQueryDto, BookStatusDto, CreateBookDto, UpdateBookDto } from './dto/book.dto';

// Compras que contam como venda na inativação automática (RF0013)
const SOLD_STATUSES = ['APPROVED', 'IN_TRANSIT', 'DELIVERED'];

// Livro como o administrador o vê: com os códigos dos domínios, situação, estoque e custos
export interface AdminBookView {
  id: number;
  title: string;
  author: string;
  categories: string[];
  year: number;
  publisher: string;
  edition: string;
  isbn: string;
  pageCount: number;
  synopsis: string;
  dimensions: Book['dimensions'];
  pricingGroupId: number | null;
  pricingGroup: string;
  marginPercent: number | null;
  barcode: string;
  active: boolean;
  price: number | null;
  calculatedPrice: number | null;   // maior custo + margem do grupo (mínimo sem autorização - RN0014)
  manualPrice: number | null;
  priceAuthorizedBy: string | null;
  maxCost: number | null;
  stockQuantity: number;
}

const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

@Injectable()
export class BookService {

  constructor(
    @InjectRepository(Book)
    private bookRepository: Repository<Book>,
    @InjectRepository(BookStatusChange)
    private statusRepository: Repository<BookStatusChange>,
    private dataSource: DataSource,
    private settingsService: SettingsService,
    private config: ConfigService,
  ) {}

  // ── Catálogo do site e do chatbot: livros ativos com valor de venda ──

  async findAll(query: FindBooksQueryDto = {}): Promise<CatalogBook[]> {
    const books = await this.bookRepository.find({ where: { active: true }, order: { id: 'ASC' } });
    const category = query.category ? normalize(query.category) : null;
    const term = query.q ? normalize(query.q) : null;
    return books
      .map(toCatalogBook)
      .filter((book): book is CatalogBook => book !== null)
      .filter(book => !category || book.categories.some(name => normalize(name) === category))
      .filter(book => !term || normalize(book.title).includes(term) || normalize(book.author).includes(term));
  }

  async findOne(id: number): Promise<CatalogBook> {
    const book = await this.bookRepository.findOne({ where: { id, active: true } });
    const view = book ? toCatalogBook(book) : null;
    if (!view) {
      throw new NotFoundException('Livro não encontrado');
    }
    return view;
  }

  async categories(): Promise<string[]> {
    const books = await this.findAll();
    return [...new Set(books.flatMap(book => book.categories))].sort((a, b) => a.localeCompare(b));
  }

  // ── Administrador ──

  // RNF0013 - registros das tabelas de domínio para os formulários
  async domains() {
    const [categories, authors, publishers, pricingGroups, suppliers, statusCategories] = await Promise.all([
      this.dataSource.getRepository(Category).find({ order: { name: 'ASC' } }),
      this.dataSource.getRepository(Author).find({ order: { name: 'ASC' } }),
      this.dataSource.getRepository(Publisher).find({ order: { name: 'ASC' } }),
      this.dataSource.getRepository(PricingGroup).find({ order: { id: 'ASC' } }),
      this.dataSource.getRepository(Supplier).find({ order: { name: 'ASC' } }),
      this.dataSource.getRepository(BookStatusCategory).find({ order: { id: 'ASC' } }),
    ]);
    return {
      categories, authors, publishers, pricingGroups, suppliers,
      inactivationCategories: statusCategories.filter(category => category.type === 'INACTIVATION'),
      activationCategories: statusCategories.filter(category => category.type === 'ACTIVATION'),
    };
  }

  // RF0015 - consulta por qualquer campo de identificação, isolado ou combinado
  async search(query: AdminBooksQueryDto): Promise<AdminBookView[]> {
    const books = (await this.adminViews()).filter(book => {
      if (query.status === 'ACTIVE' && !book.active) return false;
      if (query.status === 'INACTIVE' && book.active) return false;
      const contains = (value: string | number, filter?: string) => !filter || normalize(String(value)).includes(normalize(filter));
      return (!query.id || String(book.id) === query.id.trim())
        && contains(book.title, query.title)
        && contains(book.author, query.author)
        && (!query.category || book.categories.some(name => contains(name, query.category)))
        && contains(book.publisher, query.publisher)
        && (!query.year || String(book.year) === query.year.trim())
        && contains(book.edition, query.edition)
        && contains(book.isbn, query.isbn)
        && contains(book.barcode, query.barcode)
        && contains(book.pricingGroup, query.pricingGroup);
    });
    return books;
  }

  async findForAdmin(id: number): Promise<AdminBookView> {
    const [book] = await this.adminViews([id]);
    if (!book) {
      throw new NotFoundException('Livro não encontrado');
    }
    return book;
  }

  // RF0011 - cadastro do livro (o código é o próximo número livre - RNF0021)
  async create(dto: CreateBookDto): Promise<AdminBookView> {
    const id = await this.dataSource.transaction(async manager => {
      await manager.query('LOCK TABLE books IN EXCLUSIVE MODE');
      await this.assertUnique(manager, dto.isbn, dto.barcode);
      const [{ next }] = await manager.query('SELECT COALESCE(MAX(id), 0) + 1 AS next FROM books');

      const book = manager.create(Book, { id: Number(next), active: true, price: null, manualPrice: null, priceAuthorizedBy: null });
      await this.applyData(manager, book, dto);
      await manager.save(book);
      // Todo livro tem uma posição de estoque (sem itens até a primeira entrada - RF0051)
      await manager.save(manager.create(Stock, { bookId: book.id, title: book.title, category: book.mainCategory, quantity: 0 }));
      return book.id;
    });
    return this.findForAdmin(id);
  }

  // RF0014 - alteração dos dados do livro
  async update(id: number, dto: UpdateBookDto): Promise<AdminBookView> {
    await this.dataSource.transaction(async manager => {
      const book = await manager.findOne(Book, { where: { id } });
      if (!book) {
        throw new NotFoundException('Livro não encontrado');
      }
      if (dto.isbn !== undefined || dto.barcode !== undefined) {
        await this.assertUnique(manager, dto.isbn ?? book.isbn, dto.barcode ?? book.barcode, id);
      }
      await this.applyData(manager, book, dto);

      // RN0014 - valor de venda alterado pelo administrador
      if (dto.useCalculatedPrice) {
        book.manualPrice = null;
        book.priceAuthorizedBy = null;
      } else if (dto.price !== undefined) {
        const minimum = await this.calculatedPrice(manager, book);
        if (minimum === null) {
          throw new BadRequestException('O livro ainda não tem entrada em estoque: não há valor de custo para validar a margem');
        }
        if (dto.price < minimum) {
          const expected = this.config.get<string>('SALES_MANAGER_CODE') ?? 'GERENTE-2026';
          if (!dto.managerName?.trim() || dto.managerCode !== expected) {
            throw new ForbiddenException(
              `O valor R$ ${dto.price.toFixed(2)} está abaixo da margem do grupo de precificação (mínimo R$ ${minimum.toFixed(2)}): ` +
              'é necessária a autorização de um gerente de vendas',
            );
          }
          book.priceAuthorizedBy = dto.managerName.trim();
        } else {
          book.priceAuthorizedBy = null;
        }
        book.manualPrice = Math.round(dto.price * 100) / 100;
      }

      await manager.save(book);
      await manager.update(Stock, { bookId: id }, { title: book.title, category: book.mainCategory });
      await this.recalculatePrice(manager, id);
    });
    return this.findForAdmin(id);
  }

  // RF0012/RN0015 - inativação manual com categoria e justificativa
  async inactivate(id: number, dto: BookStatusDto): Promise<AdminBookView> {
    await this.changeStatus(id, 'INACTIVATION', dto.categoryId, dto.justification, false);
    return this.findForAdmin(id);
  }

  // RF0016/RN0017 - ativação com categoria e justificativa
  async activate(id: number, dto: BookStatusDto): Promise<AdminBookView> {
    await this.changeStatus(id, 'ACTIVATION', dto.categoryId, dto.justification, false);
    return this.findForAdmin(id);
  }

  async history(id: number) {
    await this.findForAdmin(id);
    return this.statusRepository.find({ where: { book: { id } }, order: { createdAt: 'DESC' } });
  }

  // RF0013/RN0016 - inativa os livros sem estoque cujas vendas no período ficaram abaixo do parâmetro
  async runAutoInactivation(): Promise<{ inactivated: { id: number; title: string; salesValue: number }[]; minSalesValue: number; days: number }> {
    const [minSalesValue, days] = await Promise.all([
      this.settingsService.getNumber('bookAutoInactivationMinSalesValue'),
      this.settingsService.getNumber('bookAutoInactivationDays'),
    ]);
    const candidates: { id: number; title: string; sales: string }[] = await this.dataSource.query(
      `SELECT b.id, b.title,
              COALESCE((SELECT SUM((item->>'unitPrice')::numeric * (item->>'quantity')::int)
                          FROM orders o CROSS JOIN LATERAL jsonb_array_elements(o.items) item
                         WHERE (item->>'bookId')::int = b.id
                           AND o.status = ANY($1)
                           AND o."createdAt" >= now() - make_interval(days => $2)), 0) AS sales
         FROM books b
         JOIN stock s ON s."bookId" = b.id
        WHERE b.active = true AND s.quantity = 0`,
      [SOLD_STATUSES, days],
    );

    const inactivated: { id: number; title: string; salesValue: number }[] = [];
    for (const candidate of candidates) {
      const salesValue = Number(candidate.sales);
      if (salesValue >= minSalesValue) continue;
      const category = await this.dataSource.getRepository(BookStatusCategory).findOne({ where: { name: OUT_OF_MARKET, type: 'INACTIVATION' } });
      if (!category) break;
      await this.changeStatus(
        candidate.id, 'INACTIVATION', category.id,
        `Inativação automática: sem estoque e com R$ ${salesValue.toFixed(2)} em vendas nos últimos ${days} dias ` +
        `(mínimo R$ ${minSalesValue.toFixed(2)})`,
        true,
      );
      inactivated.push({ id: candidate.id, title: candidate.title, salesValue });
    }
    return { inactivated, minSalesValue, days };
  }

  // RF0052/RN0013/RN0051/RN0014 - recalcula o valor de venda (após entrada em estoque ou alteração do grupo)
  async recalculatePrice(manager: EntityManager, bookId: number): Promise<void> {
    const book = await manager.findOne(Book, { where: { id: bookId } });
    if (!book) return;
    const calculated = await this.calculatedPrice(manager, book);
    // Valor manual abaixo do novo mínimo, sem autorização do gerente, deixa de valer
    if (book.manualPrice !== null && calculated !== null && book.manualPrice < calculated && !book.priceAuthorizedBy) {
      book.manualPrice = null;
    }
    const price = book.manualPrice ?? calculated;
    await manager.update(Book, { id: bookId }, { price, manualPrice: book.manualPrice });
  }

  // ── Apoio ──

  private async calculatedPrice(manager: EntityManager, book: Book): Promise<number | null> {
    const maxCost = await this.maxCost(manager, book.id);
    return maxCost !== null && book.pricingGroup ? salePrice(maxCost, book.pricingGroup.marginPercent) : null;
  }

  private async maxCost(manager: EntityManager, bookId: number): Promise<number | null> {
    const row = await manager.createQueryBuilder(StockEntry, 'entry')
      .select('MAX(entry.costValue)', 'max')
      .where('entry.bookId = :bookId', { bookId })
      .getRawOne<{ max: string | null }>();
    return row?.max != null ? Number(row.max) : null;
  }

  // RF0011 - cadastro único: ISBN e código de barras não se repetem
  private async assertUnique(manager: EntityManager, isbn: string, barcode: string, ignoreId?: number): Promise<void> {
    const rows: { id: number; isbn: string; barcode: string }[] = await manager.query(
      'SELECT id, isbn, barcode FROM books WHERE (isbn = $1 OR barcode = $2) AND id <> $3',
      [isbn, barcode, ignoreId ?? 0],
    );
    if (rows.some(row => row.isbn === isbn)) {
      throw new ConflictException(`Já existe um livro cadastrado com o ISBN ${isbn} (código ${rows.find(row => row.isbn === isbn)!.id})`);
    }
    if (rows.length > 0) {
      throw new ConflictException(`Já existe um livro cadastrado com o código de barras ${barcode} (código ${rows[0].id})`);
    }
  }

  // Copia os dados informados para o livro, resolvendo autor, editora, categorias e grupo nas tabelas de domínio
  private async applyData(manager: EntityManager, book: Book, dto: Partial<CreateBookDto>): Promise<void> {
    if (dto.title !== undefined) book.title = dto.title.trim();
    if (dto.year !== undefined) book.year = dto.year;
    if (dto.edition !== undefined) book.edition = dto.edition.trim();
    if (dto.isbn !== undefined) book.isbn = dto.isbn;
    if (dto.pageCount !== undefined) book.pageCount = dto.pageCount;
    if (dto.synopsis !== undefined) book.synopsis = dto.synopsis.trim();
    if (dto.dimensions !== undefined) book.dimensions = { ...dto.dimensions };
    if (dto.barcode !== undefined) book.barcode = dto.barcode;
    if (dto.author !== undefined) book.author = await this.upsertByName(manager, Author, dto.author);
    if (dto.publisher !== undefined) book.publisher = await this.upsertByName(manager, Publisher, dto.publisher);

    if (dto.categories !== undefined) {
      const names = [...new Set(dto.categories.map(name => name.trim()).filter(Boolean))];
      const found = await manager.find(Category, { where: { name: In(names) } });
      const missing = names.filter(name => !found.some(category => category.name === name));
      if (missing.length > 0) {
        throw new BadRequestException(`Categoria não cadastrada: ${missing.join(', ')}`);
      }
      book.categories = names.map(name => found.find(category => category.name === name)!);
      book.mainCategory = names[0];
    }

    if (dto.pricingGroupId !== undefined) {
      const group = await manager.findOne(PricingGroup, { where: { id: dto.pricingGroupId } });
      if (!group) {
        throw new BadRequestException('Grupo de precificação não encontrado');
      }
      book.pricingGroup = group;
    }
  }

  private async upsertByName<T extends Author | Publisher>(manager: EntityManager, entity: new () => T, name: string): Promise<T> {
    const clean = name.trim().replace(/\s+/g, ' ');
    const repository = manager.getRepository(entity);
    const existing = await repository.createQueryBuilder('row').where('LOWER(row.name) = LOWER(:name)', { name: clean }).getOne();
    return existing ?? repository.save(repository.create({ name: clean } as T));
  }

  private async changeStatus(
    id: number, type: BookStatusCategoryType, categoryId: number, justification: string, automatic: boolean,
  ): Promise<void> {
    await this.dataSource.transaction(async manager => {
      const book = await manager.findOne(Book, { where: { id } });
      if (!book) {
        throw new NotFoundException('Livro não encontrado');
      }
      const inactivating = type === 'INACTIVATION';
      if (inactivating && !book.active) {
        throw new BadRequestException('O livro já está inativo');
      }
      if (!inactivating && book.active) {
        throw new BadRequestException('O livro já está ativo');
      }
      const category = await manager.findOne(BookStatusCategory, { where: { id: categoryId, type } });
      if (!category) {
        throw new BadRequestException(inactivating ? 'Categoria de inativação inválida' : 'Categoria de ativação inválida');
      }
      // RN0016 - FORA DE MERCADO é reservada à inativação automática
      if (inactivating && !automatic && category.name === OUT_OF_MARKET) {
        throw new BadRequestException(`A categoria ${OUT_OF_MARKET} é usada somente na inativação automática`);
      }
      await manager.update(Book, { id }, { active: !inactivating });
      await manager.save(manager.create(BookStatusChange, {
        book: { id }, action: inactivating ? 'INACTIVATED' : 'ACTIVATED', category, justification: justification.trim(), automatic,
      }));
    });
  }

  private async adminViews(ids?: number[]): Promise<AdminBookView[]> {
    const books = await this.bookRepository.find({ where: ids ? { id: In(ids) } : {}, order: { id: 'ASC' } });
    if (books.length === 0) return [];
    const bookIds = books.map(book => book.id);
    const [stocks, costs] = await Promise.all([
      this.dataSource.getRepository(Stock).find({ where: { bookId: In(bookIds) } }),
      this.dataSource.getRepository(StockEntry).createQueryBuilder('entry')
        .select('entry.bookId', 'bookId').addSelect('MAX(entry.costValue)', 'max')
        .where('entry.bookId IN (:...bookIds)', { bookIds }).groupBy('entry.bookId')
        .getRawMany<{ bookId: number; max: string }>(),
    ]);
    return books.map(book => {
      const maxCost = costs.find(cost => Number(cost.bookId) === book.id)?.max;
      const calculated = maxCost !== undefined && book.pricingGroup ? salePrice(Number(maxCost), book.pricingGroup.marginPercent) : null;
      return {
        id: book.id,
        title: book.title,
        author: book.author?.name ?? '',
        categories: orderedCategories(book),
        year: book.year,
        publisher: book.publisher?.name ?? '',
        edition: book.edition,
        isbn: book.isbn,
        pageCount: book.pageCount,
        synopsis: book.synopsis,
        dimensions: book.dimensions,
        pricingGroupId: book.pricingGroup?.id ?? null,
        pricingGroup: book.pricingGroup?.name ?? '',
        marginPercent: book.pricingGroup?.marginPercent ?? null,
        barcode: book.barcode,
        active: book.active,
        price: book.price,
        calculatedPrice: calculated,
        manualPrice: book.manualPrice,
        priceAuthorizedBy: book.priceAuthorizedBy,
        maxCost: maxCost !== undefined ? Number(maxCost) : null,
        stockQuantity: stocks.find(stock => stock.bookId === book.id)?.quantity ?? 0,
      };
    });
  }

}
