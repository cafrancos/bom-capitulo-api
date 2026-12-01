import { Injectable, OnModuleInit, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Stock } from './stock.entity';
import { CartItem } from './cart-item.entity';
import { OrderItemSnapshot } from '../order/order.entity';
import { StockEntry } from './stock-entry.entity';
import { StockEntryDto } from './dto/stock-quantity.dto';
import { Supplier } from '../book/domain/supplier.entity';
import { BookService } from '../book/book.service';

// Estoque inicial dos livros do catálogo (mesmos ids, categorias e quantidades do mock do front)
const STOCK_SEED = [
  { bookId: 1, title: 'The Great Gatsby', category: 'Ficção', quantity: 10 },
  { bookId: 2, title: 'To Kill a Mockingbird', category: 'Ficção', quantity: 10 },
  { bookId: 3, title: 'Verity', category: 'Suspense', quantity: 15 },
  { bookId: 4, title: 'A Cabeça do Santo', category: 'Ficção', quantity: 22 },
  { bookId: 5, title: 'Nunca Minta', category: 'Suspense', quantity: 18 },
  { bookId: 6, title: 'A Empregada', category: 'Suspense', quantity: 12 },
  { bookId: 7, title: 'A Psicologia Financeira', category: 'Finanças', quantity: 9 },
  { bookId: 8, title: 'A Biblioteca da Meia-Noite', category: 'Ficção', quantity: 14 },
  { bookId: 9, title: 'Mulheres que Correm com os Lobos', category: 'Autoajuda', quantity: 7 },
  { bookId: 10, title: 'As 48 Leis do Poder', category: 'Autoajuda', quantity: 11 },
  { bookId: 11, title: 'O Pequeno Príncipe', category: 'Clássico', quantity: 30 },
  { bookId: 12, title: 'Mulher em Queda', category: 'Suspense', quantity: 25 },
];

export interface StockPosition {
  bookId: number;
  title: string;
  category: string | null;
  quantity: number;   // estoque físico
  reserved: number;   // bloqueado em carrinhos (RN0044)
  blocked: number;    // em compras EM PROCESSAMENTO (RN0028)
  available: number;  // disponível para venda
}

@Injectable()
export class StockService implements OnModuleInit {

  constructor(
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    private bookService: BookService,
  ) {}

  async onModuleInit() {
    for (const seed of STOCK_SEED) {
      const exists = await this.stockRepository.findOne({ where: { bookId: seed.bookId } });
      if (!exists) {
        await this.stockRepository.save(this.stockRepository.create(seed));
      } else if (!exists.category) {
        // Livros cadastrados antes da análise de vendas recebem a categoria do catálogo
        await this.stockRepository.update({ bookId: seed.bookId }, { category: seed.category });
      }
    }
  }

  // RN0044/RN0045 - itens cujo prazo venceu saem do carrinho e são desbloqueados
  async expireReservations(manager: EntityManager): Promise<void> {
    await manager.createQueryBuilder()
      .update(CartItem)
      .set({ status: 'EXPIRED' })
      .where('status = :status', { status: 'ACTIVE' })
      .andWhere('"expiresAt" <= now()')
      .execute();
  }

  async findStock(manager: EntityManager, bookId: number, lock = false): Promise<Stock> {
    const stock = await manager.findOne(Stock, {
      where: { bookId },
      ...(lock ? { lock: { mode: 'pessimistic_write' as const } } : {}),
    });
    if (!stock) {
      throw new NotFoundException(`Livro ${bookId} não encontrado no estoque`);
    }
    return stock;
  }

  // Quantidade disponível para o cliente: as reservas do próprio cliente não contam contra ele
  async availableFor(manager: EntityManager, bookId: number, customerId?: number): Promise<number> {
    const position = await this.position(manager, await this.findStock(manager, bookId), customerId);
    return position.available;
  }

  // Posição de estoque de todos os livros (para o catálogo e para o administrador)
  async list(manager: EntityManager, customerId?: number): Promise<StockPosition[]> {
    await this.expireReservations(manager);
    const stocks = await manager.find(Stock, { order: { bookId: 'ASC' } });
    return Promise.all(stocks.map(stock => this.position(manager, stock, customerId)));
  }

  // RN0031/RN0032 - na finalização, confere o estoque de cada item e retira os itens do carrinho
  // (a partir daqui eles ficam bloqueados pela compra EM PROCESSAMENTO)
  async reserveForOrder(manager: EntityManager, customerId: number, items: OrderItemSnapshot[]): Promise<void> {
    await this.expireReservations(manager);

    const quantities = new Map<number, { title: string; quantity: number }>();
    for (const item of items) {
      const current = quantities.get(item.bookId);
      quantities.set(item.bookId, { title: item.title, quantity: (current?.quantity ?? 0) + item.quantity });
    }

    for (const [bookId, { title, quantity }] of quantities) {
      // Trava a linha do estoque para que compras simultâneas não vendam a mesma unidade
      const stock = await this.findStock(manager, bookId, true);
      const { available } = await this.position(manager, stock, customerId);
      if (quantity > available) {
        throw new BadRequestException(
          available > 0
            ? `Estoque insuficiente para "${title}": disponível ${available} unidade(s)`
            : `"${title}" está indisponível no estoque`,
        );
      }
    }

    await manager.createQueryBuilder()
      .delete()
      .from(CartItem)
      .where('"customerId" = :customerId', { customerId })
      .andWhere('"bookId" IN (:...bookIds)', { bookIds: [...quantities.keys()] })
      .execute();
  }

  // RF0053/RN0028 - baixa no estoque apenas quando a compra é aprovada
  async deductForApprovedOrder(manager: EntityManager, items: OrderItemSnapshot[]): Promise<void> {
    for (const item of items) {
      await manager.decrement(Stock, { bookId: item.bookId }, 'quantity', item.quantity);
    }
  }

  // RF0054 - reentrada no estoque dos itens trocados
  async returnToStock(manager: EntityManager, items: OrderItemSnapshot[]): Promise<void> {
    for (const item of items) {
      await manager.increment(Stock, { bookId: item.bookId }, 'quantity', item.quantity);
    }
  }

  // RF0051/RN0050 - entrada de itens no estoque com custo, fornecedor e data (RN0061/RN0062/RNF0064 validados no DTO).
  // O valor de venda do livro é recalculado com o maior custo (RF0052, RN0051).
  async addEntry(manager: EntityManager, bookId: number, dto: StockEntryDto): Promise<StockPosition> {
    await this.findStock(manager, bookId);
    const supplier = await manager.findOne(Supplier, { where: { id: dto.supplierId } });
    if (!supplier) {
      throw new BadRequestException('Fornecedor não encontrado');
    }
    await manager.save(manager.create(StockEntry, {
      bookId, quantity: dto.quantity, costValue: dto.costValue, supplier, entryDate: dto.entryDate.slice(0, 10),
    }));
    await manager.increment(Stock, { bookId }, 'quantity', dto.quantity);
    await this.bookService.recalculatePrice(manager, bookId);
    return this.position(manager, await this.findStock(manager, bookId));
  }

  // Entradas em estoque de um livro, da mais recente para a mais antiga
  async entries(manager: EntityManager, bookId: number): Promise<StockEntry[]> {
    await this.findStock(manager, bookId);
    return manager.find(StockEntry, { where: { bookId }, order: { entryDate: 'DESC', id: 'DESC' } });
  }

  // Ajuste de inventário (ex.: perda ou avaria): define o estoque físico do livro
  async adjust(manager: EntityManager, bookId: number, quantity: number): Promise<StockPosition> {
    await this.findStock(manager, bookId);
    await manager.update(Stock, { bookId }, { quantity });
    return this.position(manager, await this.findStock(manager, bookId));
  }

  private async position(manager: EntityManager, stock: Stock, customerId?: number): Promise<StockPosition> {
    const reservedQuery = manager.createQueryBuilder(CartItem, 'cart')
      .select('COALESCE(SUM(cart.quantity), 0)', 'total')
      .where('cart."bookId" = :bookId', { bookId: stock.bookId })
      .andWhere('cart.status = :status', { status: 'ACTIVE' })
      .andWhere('cart."expiresAt" > now()');
    if (customerId !== undefined) {
      reservedQuery.andWhere('cart."customerId" <> :customerId', { customerId });
    }
    const reserved = Number((await reservedQuery.getRawOne())?.total ?? 0);

    const [{ total }] = await manager.query(
      `SELECT COALESCE(SUM((item->>'quantity')::int), 0) AS total
         FROM orders o CROSS JOIN LATERAL jsonb_array_elements(o.items) item
        WHERE o.status = 'PROCESSING' AND (item->>'bookId')::int = $1`,
      [stock.bookId],
    );
    const blocked = Number(total);

    return {
      bookId: stock.bookId,
      title: stock.title,
      category: stock.category,
      quantity: stock.quantity,
      reserved,
      blocked,
      available: Math.max(0, stock.quantity - reserved - blocked),
    };
  }

}
