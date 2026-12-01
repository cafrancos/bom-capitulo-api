import { CatalogBook as Book } from '../book/catalog-book';
import { findMentionedBooks, formatBRL } from './prompts';
import { normalizeText } from './guardrails';

/**
 * Contexto factual para perguntas sobre o catálogo e a loja.
 *
 * Perguntas de fato (sobre um livro, uma categoria, um autor ou as regras da loja) são respondidas pelo modelo base,
 * que recebe junto da mensagem os dados exatos do catálogo. O modelo ajustado é especializado em recomendação e
 * não é usado nesses casos, pois tende a responder com uma sugestão em vez do dado solicitado.
 */

/** Verbos e expressões que caracterizam um pedido de recomendação. */
const RECOMMENDATION_REQUEST = /\b(recomend\w*|indi[cq]\w*|suger\w*|sugir\w*|sugest\w*|parecid\w*|semelhante\w*)\b/;

/** Perguntas genéricas sobre a disponibilidade de livros ("Vocês têm livros de...?"). */
const ASKS_FOR_BOOKS = /\b(tem|tens|voces tem|existe|existem|vende|vendem|quais|qual|lista|mostra)\b.*\blivros?\b|\blivros? (de|sobre)\b/;

/** Regras da loja, incluídas quando a mensagem trata do respectivo assunto. */
const STORE_FACTS: { pattern: RegExp; fact: string }[] = [
  {
    pattern: /\b(troca|trocas|trocar|devolu\w*|devolver)\b/,
    fact: 'Trocas: depois que o pedido é entregue, o cliente abre "Meus Pedidos" e solicita a troca do item ou da compra inteira. Quando a troca é aprovada e o item chega, o cliente recebe um cupom de troca com o valor, para usar em outra compra.',
  },
  {
    pattern: /\b(frete|entrega|entregar|prazo|envio)\b/,
    fact: 'Frete: taxa da região do estado de entrega mais R$ 4,00 por kg dos livros. O valor aparece no carrinho quando o cliente informa o endereço.',
  },
  {
    pattern: /\b(pagamento|pagar|pago|cartao|cartoes|credito|cupom|cupons)\b/,
    fact: 'Pagamento: cartão de crédito, inclusive mais de um cartão na mesma compra, e cupons de troca ou promocionais. Os cupons de troca são gerados quando uma troca é aprovada; os promocionais são divulgados pela loja. O cupom é informado na tela de pagamento.',
  },
];

/** Ficha completa de um livro, usada em perguntas sobre um título específico. */
function bookSheet(book: Book): string {
  return `“${book.title}”: autor ${book.author}; categoria ${book.category}; editora ${book.publisher}; ano ${book.year}; ` +
    `${book.pageCount} páginas; preço ${formatBRL(book.price)}; sinopse: ${book.synopsis}`;
}

/** Lista resumida (título, autor e preço), usada em perguntas por categoria ou autor. */
function bookList(books: Book[]): string {
  return books.map(book => `“${book.title}” (${book.author}, ${formatBRL(book.price)})`).join('; ');
}

/**
 * Categorias do catálogo citadas na mensagem. Reconhece as formas de plural do português
 * (+s, +es, -il → -is, -al/-el/-ol → -ais/-eis/-ois, -ão → -ões).
 */
export function mentionedCategories(message: string, catalog: Book[]): string[] {
  const text = normalizeText(message);
  return [...new Set(catalog.flatMap(book => book.categories))].filter(category => {
    const name = normalizeText(category);
    const forms = [name, `${name}s`, `${name}es`, name.replace(/il$/, 'is').replace(/([aeo])l$/, '$1is'),name.replace(/ao$/, 'oes')];
    return forms.some(form => new RegExp(`\\b${form}\\b`).test(text));
  });
}

/**
 * Autores do catálogo citados na mensagem, pelo nome completo ou pelo sobrenome. Sobrenomes com menos de
 * 5 letras exigem o nome completo, para evitar falsos positivos com palavras comuns.
 */
export function mentionedAuthors(message: string, catalog: Book[]): string[] {
  const text = normalizeText(message);
  return [...new Set(catalog.map(book => book.author))].filter(author => {
    const lastName = normalizeText(author.split(' ').at(-1) ?? author);
    return text.includes(normalizeText(author)) || (lastName.length >= 5 && new RegExp(`\\b${lastName}\\b`).test(text));
  });
}

/** Palavras que, logo após "livro", indicam uma descrição e não um título ("livro de", "livro para", "livro bom"). */
const NOT_A_TITLE = /^(de|do|da|dos|das|sobre|para|pra|pro|que|com|sem|um|uma|bom|boa|bons|boas|legal|novo|nova|novos|parecid[oa]s?|igual|semelhante|mais|menos|barat[oa]s?|car[oa]s?|curt[oa]s?|long[oa]s?|grande|pequeno|recente|antigo|melhor|melhores|pior|top|otimo|famoso|esse|este|aquele|desse|dessa|deste|seu|meu|minha|ai|em|no|na|nos|nas|e|ou|infantil|infantis|ate|tipo|como|onde|pelo|pela|a|o|os|as|ja|eu|voce|aqui)$/;

/** Título explícito na mensagem: entre aspas, ou iniciado por maiúscula logo após "livro" ("o livro Sapiens"). */
const TITLE_REQUEST = /[“"]([^”"]{2,60})[”"]|\b[Ll]ivros?\s+([A-ZÀ-Ú][^?.!,;]{1,60})/;

/**
 * Título solicitado pelo cliente que não existe no catálogo (ex.: "Me recomenda o livro Sapiens").
 *
 * @returns o título citado, ou `null` quando a mensagem não cita título ou cita um livro, autor ou categoria do catálogo.
 */
export function unknownRequestedTitle(message: string, catalog: Book[]): string | null {
  if (findMentionedBooks(message, catalog).length > 0) return null;
  if (mentionedCategories(message, catalog).length > 0 || mentionedAuthors(message, catalog).length > 0) return null;
  const match = TITLE_REQUEST.exec(message);
  const title = (match?.[1] ?? match?.[2])?.trim();
  if (!title) return null;
  const firstWord = normalizeText(title.split(/\s+/)[0]);
  return NOT_A_TITLE.test(firstWord) ? null : title;
}

/**
 * Monta o contexto factual para responder à mensagem.
 *
 * @returns os dados do catálogo e da loja relacionados à mensagem, ou `null` quando ela é um pedido de
 * recomendação ou não solicita dados (nesses casos, responde o modelo ajustado).
 */
export function buildCatalogFacts(message: string, catalog: Book[]): string | null {
  const text = normalizeText(message);
  const facts: string[] = [];

  for (const { pattern, fact } of STORE_FACTS) {
    if (pattern.test(text)) facts.push(fact);
  }
  const asksStore = facts.length > 0;
  if (RECOMMENDATION_REQUEST.test(text) && !asksStore) return null;

  for (const book of findMentionedBooks(message, catalog)) {
    facts.push(bookSheet(book));
  }

  // RN0012: o livro pertence a todas as suas categorias, não apenas à principal
  for (const category of mentionedCategories(message, catalog)) {
    const books = catalog.filter(book => book.categories.includes(category));
    facts.push(`Livros de ${category} no catálogo (são ${books.length}; cite todos): ${bookList(books)}.`);
  }

  for (const author of mentionedAuthors(message, catalog)) {
    const books = catalog.filter(book => book.author === author);
    facts.push(`Livros de ${author} no catálogo (são ${books.length}; cite todos): ${bookList(books)}.`);
  }

  // Assunto inexistente no catálogo: informa as categorias disponíveis
  if (facts.length === 0 && ASKS_FOR_BOOKS.test(text)) {
    const categories = [...new Set(catalog.flatMap(book => book.categories))];
    facts.push(`O catálogo tem somente livros destas categorias: ${categories.join(', ')}. Livros de outros assuntos não estão disponíveis.`);
  }

  return facts.length > 0 ? facts.join('\n') : null;
}
