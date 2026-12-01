import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { CartItem } from './cart-item.entity';
import { Stock } from './stock.entity';
import { StockService } from './stock.service';
import { CustomerService } from '../customer/customer.service';
import { SettingsService } from '../settings/settings.service';
import { Book } from '../book/book.entity';

export interface CartView {
  items: { bookId: number; title: string; quantity: number; available: number }[];
  // RNF0042 - itens retirados por expiração do bloqueio: a compra fica desabilitada até serem readicionados
  removedItems: { bookId: number; title: string; quantity: number; expiredAt: Date }[];
  expiresAt: Date | null;
  reservationSeconds: number;
  warningSeconds: number;
  // RN0032 - avisos de itens ajustados ou removidos porque o estoque mudou
  alerts: string[];
}

@Injectable()
export class CartService {

  constructor(
    private dataSource: DataSource,
    private stockService: StockService,
    private customerService: CustomerService,
    private settingsService: SettingsService,
  ) {}

  // RF0031 - visualizar o carrinho (revalidando o estoque - RN0032)
  async getCart(customerId: number): Promise<CartView> {
    await this.customerService.findOne(customerId);
    return this.dataSource.transaction(manager => this.buildView(manager, customerId));
  }

  // RF0031/RF0032 - adicionar livro ao carrinho, com bloqueio temporário do item (RN0044)
  async addItem(customerId: number, bookId: number, quantity: number): Promise<CartView> {
    await this.customerService.findOne(customerId);
    return this.dataSource.transaction(async manager => {
      await this.stockService.expireReservations(manager);
      const stock = await this.stockService.findStock(manager, bookId, true);
      // RF0012/RF0013 - livro inativo não pode ser comprado
      if (await manager.exists(Book, { where: { id: bookId, active: false } })) {
        throw new BadRequestException(`"${stock.title}" não está disponível para venda`);
      }

      const existing = await manager.findOne(CartItem, { where: { customerId, bookId } });
      const inCart = existing?.status === 'ACTIVE' ? existing.quantity : 0;
      const available = await this.stockService.availableFor(manager, bookId, customerId);
      assertAvailable(stock, inCart + quantity, available, inCart);

      const reservationSeconds = await this.settingsService.getNumber('cartReservationSeconds');
      const expiresAt = new Date(Date.now() + reservationSeconds * 1000);
      await manager.save(CartItem, {
        ...(existing ?? { customerId, bookId }),
        quantity: inCart + quantity,
        status: 'ACTIVE',
        expiresAt,
      });

      // RN0044 - o prazo é relativo ao último item incluído: vale para todo o carrinho
      await manager.update(CartItem, { customerId, status: 'ACTIVE' }, { expiresAt });
      return this.buildView(manager, customerId);
    });
  }

  // RF0032 - alterar a quantidade de um item do carrinho (RN0031)
  async updateItem(customerId: number, bookId: number, quantity: number): Promise<CartView> {
    await this.customerService.findOne(customerId);
    return this.dataSource.transaction(async manager => {
      await this.stockService.expireReservations(manager);
      const item = await manager.findOne(CartItem, { where: { customerId, bookId, status: 'ACTIVE' } });
      if (!item) {
        throw new NotFoundException('Este livro não está no carrinho');
      }
      const stock = await this.stockService.findStock(manager, bookId, true);
      const available = await this.stockService.availableFor(manager, bookId, customerId);
      assertAvailable(stock, quantity, available, item.quantity);

      await manager.update(CartItem, { id: item.id }, { quantity });
      return this.buildView(manager, customerId);
    });
  }

  // RF0031 - excluir item do carrinho (também descarta um item já retirado por expiração)
  async removeItem(customerId: number, bookId: number): Promise<CartView> {
    await this.customerService.findOne(customerId);
    return this.dataSource.transaction(async manager => {
      await manager.delete(CartItem, { customerId, bookId });
      return this.buildView(manager, customerId);
    });
  }

  async clear(customerId: number): Promise<CartView> {
    await this.customerService.findOne(customerId);
    return this.dataSource.transaction(async manager => {
      await manager.delete(CartItem, { customerId });
      return this.buildView(manager, customerId);
    });
  }

  private async buildView(manager: EntityManager, customerId: number): Promise<CartView> {
    await this.stockService.expireReservations(manager);
    const alerts: string[] = [];
    const rows = await manager.find(CartItem, { where: { customerId }, order: { createdAt: 'ASC', id: 'ASC' } });
    const titles = new Map((await manager.find(Stock)).map(stock => [stock.bookId, stock.title]));

    const items: CartView['items'] = [];
    const removedItems: CartView['removedItems'] = [];
    for (const row of rows) {
      const title = titles.get(row.bookId) ?? `Livro ${row.bookId}`;
      if (row.status === 'EXPIRED') {
        removedItems.push({ bookId: row.bookId, title, quantity: row.quantity, expiredAt: row.expiresAt });
        continue;
      }

      // RN0032 - o estoque mudou desde a inclusão: ajusta a quantidade ou retira o item
      const available = await this.stockService.availableFor(manager, row.bookId, customerId);
      if (available <= 0) {
        await manager.delete(CartItem, { id: row.id });
        alerts.push(`"${title}" ficou indisponível e foi retirado do carrinho`);
        continue;
      }
      if (row.quantity > available) {
        await manager.update(CartItem, { id: row.id }, { quantity: available });
        alerts.push(`A quantidade de "${title}" foi ajustada para ${available}, conforme o estoque disponível`);
        row.quantity = available;
      }
      items.push({ bookId: row.bookId, title, quantity: row.quantity, available });
    }

    const active = rows.filter(row => row.status === 'ACTIVE');
    return {
      items,
      removedItems,
      expiresAt: active.length > 0 ? active[0].expiresAt : null,
      reservationSeconds: await this.settingsService.getNumber('cartReservationSeconds'),
      warningSeconds: await this.settingsService.getNumber('cartExpirationWarningSeconds'),
      alerts,
    };
  }

}

// RN0031 - não permite item sem estoque nem quantidade acima do disponível
function assertAvailable(stock: Stock, requested: number, available: number, inCart: number): void {
  if (available <= 0) {
    throw new BadRequestException(`"${stock.title}" está indisponível no estoque.`);
  }
  if (requested > available) {
    const canAdd = available - inCart;
    throw new BadRequestException(
      canAdd > 0
        ? `Estoque insuficiente: você ainda pode adicionar ${canAdd} unidade(s).`
        : `Você já tem no carrinho todas as ${available} unidades disponíveis.`,
    );
  }
}
