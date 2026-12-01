import { CatalogBook as Book } from '../book/catalog-book';
import { PurchaseProfile } from './purchase-profile';
import { normalizeText } from './guardrails';
import { findMentionedBooks } from './prompts';

/**
 * Validação das respostas de recomendação geradas pelo modelo.
 *
 * Modelos de pequeno porte podem citar livros inexistentes ou atribuir ao cliente compras que ele não fez.
 * A resposta é confrontada com o catálogo e com o perfil de compras; havendo inconsistência, o ChatbotService
 * a substitui por uma resposta montada a partir do ranking de afinidade.
 */

/** Títulos entre aspas na resposta. */
const QUOTED = /[“"]([^”"]{2,80})[”"]/g;
/** Categorias atribuídas ao cliente ("Você costuma ler Suspense..."). */
const READS = /costuma ler ([^,.;]+)/i;
/** Categorias atribuídas ao cliente ("...com destaque para Finanças, recomendo..."). */
const HIGHLIGHT = /com destaque para ([^,.;]+?)(?:,| recomendo|$)/i;
/** Autor atribuído às compras do cliente ("...já levou livros de Colleen Hoover"). */
const BOUGHT_AUTHOR = /j[aá] levou livros? d[eao]s? ([^,.;]+)/i;
/** Introdução que cita livros comprados ("Como você comprou “X”, acho que..."). */
const BOUGHT_BOOK = /como voc[eê] comprou ([^,.;]*?)(?:, acho| acho|$)/i;

/** Compara títulos ignorando acentos e caixa; aceita subtítulo omitido ou acrescentado. */
function sameTitle(a: string, b: string): boolean {
  const x = normalizeText(a).trim();
  const y = normalizeText(b).trim();
  return x === y || (Math.min(x.length, y.length) >= 5 && (x.startsWith(y) || y.startsWith(x)));
}

function quotedTitles(text: string): string[] {
  return [...text.matchAll(QUOTED)].map(match => match[1]);
}

/** Compara nomes de autores pelo nome completo, por inclusão ou pelo sobrenome. */
function sameName(a: string, b: string): boolean {
  const x = normalizeText(a).trim();
  const y = normalizeText(b).trim();
  const lastName = (name: string) => name.split(/\s+/).at(-1) ?? name;
  return x === y || x.includes(y) || y.includes(x) || lastName(x) === lastName(y);
}

/** Restrições expressas pelo cliente na mensagem. */
export interface RecommendationRequest {
  /** Categorias solicitadas ("livros infantis"). */
  categories: string[];
  /** Autores solicitados ("um livro da Socorro Acioli"). */
  authors: string[];
  /** Livros citados pelo cliente, que podem aparecer na resposta mesmo já comprados. */
  references?: number[];
}

/**
 * Verifica a consistência de uma resposta de recomendação.
 *
 * Regras, na ordem de verificação:
 * 1. todo título citado existe no catálogo;
 * 2. havendo categoria ou autor solicitado, ao menos um livro recomendado atende ao pedido;
 * 3. as categorias e autores atribuídos ao cliente constam do perfil de compras;
 * 4. os livros citados como comprados foram de fato comprados;
 * 5. nenhum livro já comprado é recomendado, exceto os citados pelo próprio cliente.
 *
 * @returns a descrição da inconsistência encontrada, ou `null` se a resposta é válida.
 */
export function recommendationProblem(
  answer: string, profile: PurchaseProfile, catalog: Book[], request: RecommendationRequest = { categories: [], authors: [] },
): string | null {
  const invented = quotedTitles(answer).find(title => !catalog.some(book => sameTitle(book.title, title)));
  if (invented) return `livro fora do catálogo: “${invented}”`;

  if (request.categories.length > 0 || request.authors.length > 0) {
    const recommended = findMentionedBooks(answer, catalog)
      .filter(book => !profile.books.some(bought => bought.bookId === book.id));
    const attends = (book: Book) => request.authors.includes(book.author)
      || book.categories.some(category => request.categories.includes(category));
    if (!recommended.some(attends)) {
      return `não atende o pedido: ${[...request.categories, ...request.authors].join(', ')}`;
    }
  }

  for (const pattern of [READS, HIGHLIGHT]) {
    const match = pattern.exec(answer);
    if (!match) continue;
    const named = match[1].replace(/\s+e\s+j[aá] levou.*$/i, '').split(/\s+e\s+/);
    const unknown = named.find(name => !profile.categories.some(category => normalizeText(category.name) === normalizeText(name.trim())));
    if (unknown) return `categoria que o cliente não compra: ${unknown.trim()}`;
  }

  const author = BOUGHT_AUTHOR.exec(answer);
  if (author && !profile.authors.some(bought => sameName(bought.name, author[1]))) {
    return `autor que o cliente não comprou: ${author[1].trim()}`;
  }

  const bought = BOUGHT_BOOK.exec(answer);
  if (bought) {
    const notBought = quotedTitles(bought[1]).find(title => !profile.books.some(book => sameTitle(book.title, title)));
    if (notBought) return `livro que o cliente não comprou: “${notBought}”`;
  }

  // A introdução pode citar compras; fora dela, livro comprado só é aceito se o cliente o mencionou
  const recommendations = bought ? answer.replace(bought[0], '') : answer;
  const repeated = findMentionedBooks(recommendations, catalog).find(book =>
    profile.books.some(item => item.bookId === book.id) && !request.references?.includes(book.id));
  if (repeated) return `livro que o cliente já comprou: “${repeated.title}”`;
  return null;
}
