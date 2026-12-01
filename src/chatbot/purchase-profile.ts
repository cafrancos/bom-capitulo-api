import { CatalogBook as Book } from '../book/catalog-book';
import { OrderItemSnapshot } from '../order/order.entity';
import { OrderStatus } from '../order/order-status';

/**
 * Perfil de preferências do cliente e ranking de recomendação.
 *
 * As preferências são derivadas exclusivamente do histórico de compras (RNF0044, critério e): dado objetivo,
 * já disponível no sistema e que não depende de informação declarada pelo cliente.
 */

/** Status de pedido considerados compra efetiva. Pedidos em processamento ou reprovados são desconsiderados. */
export const PURCHASE_STATUSES: OrderStatus[] = [
  OrderStatus.APPROVED,
  OrderStatus.IN_TRANSIT,
  OrderStatus.DELIVERED,
  OrderStatus.IN_EXCHANGE,
  OrderStatus.EXCHANGE_AUTHORIZED,
  OrderStatus.EXCHANGED,
];

export interface PurchaseOrder {
  createdAt: Date;
  items: Pick<OrderItemSnapshot, 'bookId' | 'title' | 'quantity'>[];
}

export interface PurchasedBook {
  bookId: number;
  title: string;
  author: string | null;
  category: string | null;
  quantity: number;
  lastPurchasedAt: Date;
}

export interface RankedPreference {
  name: string;
  quantity: number;
}

/** Preferências do cliente: livros comprados e, a partir deles, as categorias e os autores mais comprados. */
export interface PurchaseProfile {
  /** Ordenados do mais recente para o mais antigo. */
  books: PurchasedBook[];
  /** Ordenadas pela quantidade comprada, em ordem decrescente. */
  categories: RankedPreference[];
  /** Ordenados pela quantidade comprada, em ordem decrescente. */
  authors: RankedPreference[];
}

/** Consolida os itens dos pedidos em um perfil de compras, agregando quantidades por livro, categoria e autor. */
export function buildPurchaseProfile(orders: PurchaseOrder[], catalog: Book[]): PurchaseProfile {
  const byId = new Map(catalog.map(book => [book.id, book]));
  const books = new Map<number, PurchasedBook>();

  for (const order of orders) {
    for (const item of order.items) {
      const book = byId.get(item.bookId);
      const current = books.get(item.bookId);
      if (current) {
        current.quantity += item.quantity;
        if (order.createdAt > current.lastPurchasedAt) current.lastPurchasedAt = order.createdAt;
      } else {
        books.set(item.bookId, {
          bookId: item.bookId,
          title: book?.title ?? item.title,
          author: book?.author ?? null,
          category: book?.category ?? null,
          quantity: item.quantity,
          lastPurchasedAt: order.createdAt,
        });
      }
    }
  }

  const purchased = [...books.values()].sort((a, b) =>
    b.lastPurchasedAt.getTime() - a.lastPurchasedAt.getTime() || a.bookId - b.bookId);

  return {
    books: purchased,
    categories: rank(purchased, book => book.category),
    authors: rank(purchased, book => book.author),
  };
}

function rank(books: PurchasedBook[], key: (book: PurchasedBook) => string | null): RankedPreference[] {
  const totals = new Map<string, number>();
  for (const book of books) {
    const name = key(book);
    if (name) totals.set(name, (totals.get(name) ?? 0) + book.quantity);
  }
  return [...totals.entries()]
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity || a.name.localeCompare(b.name));
}

/** Matriz de compra conjunta: para cada par de livros, quantos clientes compraram ambos. */
export type CoPurchaseMatrix = Map<number, Map<number, number>>;

/** Constrói a matriz de compra conjunta a partir dos pedidos de cada cliente. */
export function buildCoPurchaseMatrix(customers: PurchaseOrder[][]): CoPurchaseMatrix {
  const matrix: CoPurchaseMatrix = new Map();
  for (const orders of customers) {
    const ids = [...new Set(orders.flatMap(order => order.items.map(item => item.bookId)))];
    for (const a of ids) {
      for (const b of ids) {
        if (a === b) continue;
        const row = matrix.get(a) ?? new Map<number, number>();
        row.set(b, (row.get(b) ?? 0) + 1);
        matrix.set(a, row);
      }
    }
  }
  return matrix;
}

/** Total de unidades vendidas por livro, considerando todos os clientes. */
export function buildPopularity(customers: PurchaseOrder[][]): Map<number, number> {
  const popularity = new Map<number, number>();
  for (const order of customers.flat()) {
    for (const item of order.items) {
      popularity.set(item.bookId, (popularity.get(item.bookId) ?? 0) + item.quantity);
    }
  }
  return popularity;
}

/**
 * Ordena os livros ainda não comprados pela afinidade com o perfil do cliente.
 *
 * Pontuação (fatores normalizados entre 0 e 1):
 * - participação da categoria principal nas compras × 10;
 * - +4 se o livro pertence a qualquer categoria já comprada;
 * - participação do autor nas compras × 6;
 * - compra conjunta com os livros do cliente × 1;
 * - popularidade na loja × 0,3.
 *
 * A normalização impede que clientes com muitas compras ou livros muito vendidos dominem o resultado.
 * O mesmo ranking é usado nas conversas e nas respostas de referência do treinamento.
 *
 * @param exclude livros a desconsiderar (rejeitados ou já recomendados na conversa).
 */
export function rankRecommendations(
  profile: PurchaseProfile,
  catalog: Book[],
  coPurchase: CoPurchaseMatrix,
  popularity: Map<number, number>,
  exclude: Iterable<number> = [],
): Book[] {
  const skip = new Set([...exclude, ...profile.books.map(book => book.bookId)]);
  const share = (items: RankedPreference[]) => {
    const total = items.reduce((sum, item) => sum + item.quantity, 0) || 1;
    return new Map(items.map(item => [item.name, item.quantity / total]));
  };
  const categoryShare = share(profile.categories);
  const authorShare = share(profile.authors);
  const together = (book: Book) =>
    profile.books.reduce((sum, bought) => sum + (coPurchase.get(bought.bookId)?.get(book.id) ?? 0), 0);
  const maxTogether = Math.max(1, ...catalog.map(together));
  const maxPopularity = Math.max(1, ...popularity.values());

  // O bônus por categoria já comprada supera os sinais coletivos: esgotada a categoria preferida, a próxima
  // sugestão vem de outra categoria lida pelo cliente, e não do livro mais vendido da loja
  const bought = new Set(profile.categories.map(category => category.name));
  const score = (book: Book) =>
    (categoryShare.get(book.category) ?? 0) * 10
    + (book.categories.some(category => bought.has(category)) ? 4 : 0)
    + (authorShare.get(book.author) ?? 0) * 6
    + (together(book) / maxTogether) * 1
    + ((popularity.get(book.id) ?? 0) / maxPopularity) * 0.3;

  return catalog
    .filter(book => !skip.has(book.id))
    .map(book => ({ book, score: score(book) }))
    .sort((a, b) => b.score - a.score || a.book.id - b.book.id)
    .map(entry => entry.book);
}
