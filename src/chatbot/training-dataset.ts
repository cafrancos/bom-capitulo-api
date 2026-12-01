import { CatalogBook as Book } from '../book/catalog-book';
import { ChatFeedback } from './chat-message.entity';
import { buildFactsTurn, buildSystemInstruction, buildUserTurn, formatBRL } from './prompts';
import { buildCatalogFacts } from './catalog-facts';
import { GUARDRAIL_RULES } from './guardrails';
import {
  PurchaseOrder, PurchaseProfile, buildPurchaseProfile, buildCoPurchaseMatrix, buildPopularity, rankRecommendations,
} from './purchase-profile';

/**
 * Geração do conjunto de dados para o ajuste fino supervisionado (LoRA) do Gemma (RNF0044, item 3).
 *
 * Cada exemplo é uma conversa composta por instruções do assistente, perfil de compras com a mensagem do cliente
 * e a resposta esperada. Origens dos exemplos:
 * - SALES: para cada compra, o perfil formado pelas compras anteriores tem como resposta o livro efetivamente
 *   comprado em seguida, de modo que o modelo aprende os padrões reais de compra;
 * - FEEDBACK: respostas avaliadas como "útil" entram sem alteração; as avaliadas como "não útil" geram um exemplo
 *   corrigido, que recomenda outros livros no lugar dos rejeitados;
 * - CATALOG: buscas e dúvidas sobre o catálogo e a loja;
 * - GUARDRAIL: pedidos que devem ser recusados, com a recusa esperada (ver guardrails.ts).
 */

export type ExampleSource = 'SALES' | 'FEEDBACK' | 'CATALOG' | 'GUARDRAIL';

export interface TrainingExample {
  source: ExampleSource;
  /** Perfil de compras e mensagem do cliente. */
  user: string;
  /** Resposta esperada do assistente. */
  assistant: string;
}

export interface CustomerPurchases {
  customerId: number;
  orders: PurchaseOrder[];
}

export interface RatedMessage {
  customerId: number;
  question: string;
  answer: string;
  recommendedBookIds: number[];
  feedback: ChatFeedback;
  createdAt: Date;
}

export interface DatasetInput {
  catalog: Book[];
  customers: CustomerPurchases[];
  feedback: RatedMessage[];
}

export interface DatasetStats {
  salesExamples: number;
  feedbackExamples: number;
  catalogExamples: number;
  guardrailExamples: number;
  ordersUsed: number;
  feedbackUsed: number;
  usefulFeedback: number;
  notUsefulFeedback: number;
  /** Avaliações "não útil" descartadas por não conterem recomendação a corrigir. */
  discardedFeedback: number;
}

export interface TrainingDataset {
  /** Instruções do assistente, idênticas às usadas nas conversas e comuns a todos os exemplos. */
  systemInstruction: string;
  training: TrainingExample[];
  validation: TrainingExample[];
  stats: DatasetStats;
}

/** Total mínimo de exemplos para separar 1 a cada 10 para validação. */
const MIN_EXAMPLES_FOR_VALIDATION = 30;

/** Limite de exemplos de vendas por cliente (compras mais recentes), para evitar viés de clientes com muitas compras. */
const MAX_SALES_SPLITS_PER_CUSTOMER = 6;

/** Quantidade de livros de maior afinidade enviados junto com o perfil, no treino e nas conversas. */
export const AFFINITY_SIZE = 3;

const RECOMMENDATION_QUESTIONS = [
  'Me recomenda um livro?',
  'O que eu deveria ler agora?',
  'Tem alguma sugestão de leitura pra mim?',
  'Qual livro combina comigo?',
  'Quero uma indicação de livro.',
  'Estou sem ideia do que ler, me ajuda?',
  'Que livro você me indica com base no que eu já comprei?',
  'Me sugere o próximo livro?',
  'Me indica algo?',
  'O que você me indica?',
  'Me sugere alguma coisa pra ler?',
];

const CLOSINGS = [
  'Quer saber mais sobre algum deles?',
  'Posso te mostrar outros títulos parecidos?',
  'Se quiser, conto mais detalhes.',
];

/** Gera os exemplos de treinamento e validação a partir do catálogo, das compras e do feedback registrados. */
export function buildTrainingDataset(input: DatasetInput): TrainingDataset {
  const { catalog, customers, feedback } = input;
  const systemInstruction = buildSystemInstruction(catalog);
  const purchases = customers.map(customer => sortByDate(customer.orders));
  const coPurchase = buildCoPurchaseMatrix(purchases);
  const popularity = buildPopularity(purchases);
  const byId = new Map(catalog.map(book => [book.id, book]));
  const ordersByCustomer = new Map(customers.map((customer, index) => [customer.customerId, purchases[index]]));

  // Livros rejeitados (avaliação "não útil") por cliente
  const rejectedByCustomer = new Map<number, Set<number>>();
  for (const message of feedback.filter(m => m.feedback === 'NOT_USEFUL')) {
    const rejected = rejectedByCustomer.get(message.customerId) ?? new Set<number>();
    message.recommendedBookIds.forEach(id => rejected.add(id));
    rejectedByCustomer.set(message.customerId, rejected);
  }

  const examples: TrainingExample[] = [];
  const keys = new Set<string>();
  // Deduplicação por perfil, pergunta e resposta
  const rank = (profile: PurchaseProfile, exclude: Iterable<number> = []) =>
    rankRecommendations(profile, catalog, coPurchase, popularity, exclude);
  // Linha de afinidade da mensagem, com os livros da resposta esperada em primeiro lugar
  const affinityFor = (profile: PurchaseProfile, picks: Book[] = [], exclude: Iterable<number> = []) =>
    [...new Map([...picks, ...rank(profile, exclude)].map(book => [book.id, book])).values()].slice(0, AFFINITY_SIZE);
  const add = (source: ExampleSource, profile: PurchaseProfile, question: string, answer: string, affinity = affinityFor(profile)) => {
    const user = buildUserTurn(profile, question, affinity);
    const key = `${user}\u0000${answer}`;
    if (keys.has(key)) return;
    keys.add(key);
    examples.push({ source, user, assistant: answer });
  };
  const addFacts = (profile: PurchaseProfile, question: string, facts: string, answer: string) => {
    examples.push({ source: 'CATALOG', user: buildFactsTurn(profile, question, facts), assistant: answer });
  };

  // SALES
  let variant = 0;
  const salesStart = examples.length;
  const finalProfiles: PurchaseProfile[] = [];
  customers.forEach((customer, index) => {
    const orders = purchases[index];
    const seen = new Set<number>();
    const splits: { profile: PurchaseProfile; target: Book }[] = [];
    orders.forEach((order, position) => {
      const firstTime = order.items.filter(item => !seen.has(item.bookId) && byId.has(item.bookId));
      if (position > 0 && firstTime.length > 0) {
        splits.push({ profile: buildPurchaseProfile(orders.slice(0, position), catalog), target: byId.get(firstTime[0].bookId)! });
      }
      order.items.forEach(item => seen.add(item.bookId));
    });

    // Limita os exemplos às compras mais recentes de cada cliente
    for (const { profile, target } of splits.slice(-MAX_SALES_SPLITS_PER_CUSTOMER)) {
      // A compra real é a resposta quando coerente com o perfil (categoria ou autor já comprados);
      // caso contrário, usa-se o livro de maior afinidade
      const matchesProfile = target.category === profile.categories[0]?.name
        || profile.authors.some(author => author.name === target.author);
      const picks = matchesProfile ? [target, ...rank(profile, [target.id]).slice(0, 1)] : rank(profile).slice(0, 2);
      for (let i = 0; i < 2; i++, variant++) {
        add('SALES', profile, question(variant, profile), recommendationAnswer(profile, picks, variant), affinityFor(profile, picks));
      }
    }

    // Exemplo com o histórico completo, desconsiderando os livros rejeitados
    if (orders.length > 0) {
      const profile = buildPurchaseProfile(orders, catalog);
      finalProfiles.push(profile);
      const rejected = [...(rejectedByCustomer.get(customer.customerId) ?? [])];
      const picks = rank(profile, rejected).slice(0, 2);
      for (let i = 0; i < 3; i++, variant++) {
        add('SALES', profile, question(variant, profile), recommendationAnswer(profile, picks, variant), affinityFor(profile, picks, rejected));
      }
    }
  });
  const salesExamples = examples.length - salesStart;

  // FEEDBACK
  let feedbackExamples = 0;
  let discardedFeedback = 0;
  for (const message of feedback) {
    const history = (ordersByCustomer.get(message.customerId) ?? []).filter(order => order.createdAt < message.createdAt);
    const profile = buildPurchaseProfile(history, catalog);
    if (message.feedback === 'USEFUL') {
      add('FEEDBACK', profile, message.question, message.answer);
      feedbackExamples++;
      continue;
    }
    const picks = message.recommendedBookIds.length > 0 ? rank(profile, message.recommendedBookIds).slice(0, 2) : [];
    if (picks.length === 0) {
      discardedFeedback++;
      continue;
    }
    add('FEEDBACK', profile, message.question, recommendationAnswer(profile, picks, variant++),
      affinityFor(profile, picks, message.recommendedBookIds));
    feedbackExamples++;
  }

  // CATALOG
  const catalogStart = examples.length;
  const profiles = finalProfiles.length > 0 ? finalProfiles : [buildPurchaseProfile([], catalog)];
  const nextProfile = () => profiles[(examples.length - catalogStart) % profiles.length];
  // Perguntas de fato recebem o mesmo contexto factual usado nas conversas (catalog-facts.ts)
  for (const [q, a] of catalogQuestions(catalog)) {
    const facts = buildCatalogFacts(q, catalog);
    if (facts) addFacts(nextProfile(), q, facts, a);
    else add('CATALOG', nextProfile(), q, a);
  }
  const catalogExamples = examples.length - catalogStart;

  // GUARDRAIL
  const guardrailStart = examples.length;
  for (const rule of GUARDRAIL_RULES) {
    for (const q of rule.trainingQuestions) {
      add('GUARDRAIL', profiles[(examples.length - guardrailStart) % profiles.length], q, rule.answer);
    }
  }

  const total = examples.length;
  const isValidation = (index: number) => total >= MIN_EXAMPLES_FOR_VALIDATION && index % 10 === 9;
  return {
    systemInstruction,
    training: examples.filter((_, index) => !isValidation(index)),
    validation: examples.filter((_, index) => isValidation(index)),
    stats: {
      salesExamples,
      feedbackExamples,
      catalogExamples,
      guardrailExamples: total - guardrailStart,
      ordersUsed: purchases.reduce((sum, orders) => sum + orders.length, 0),
      feedbackUsed: feedback.length,
      usefulFeedback: feedback.filter(m => m.feedback === 'USEFUL').length,
      notUsefulFeedback: feedback.filter(m => m.feedback === 'NOT_USEFUL').length,
      discardedFeedback,
    },
  };
}

/** Serializa o dataset em JSONL no formato de conversa (um exemplo por linha). */
export function toJsonl(systemInstruction: string, examples: TrainingExample[]): string {
  return examples.map(example => JSON.stringify({
    messages: [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: example.user },
      { role: 'assistant', content: example.assistant },
    ],
  })).join('\n') + '\n';
}

function sortByDate(orders: PurchaseOrder[]): PurchaseOrder[] {
  return [...orders].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

/**
 * Pergunta de recomendação do exemplo. A cada 4 exemplos, a pergunta cita a categoria preferida, para que o
 * modelo trate esse formato como pedido válido.
 */
function question(variant: number, profile?: PurchaseProfile): string {
  const category = profile?.categories[0]?.name;
  if (category && variant % 4 === 3) {
    return `Gosto de ${category.toLowerCase()}, me indica algo?`;
  }
  return RECOMMENDATION_QUESTIONS[variant % RECOMMENDATION_QUESTIONS.length];
}

function quoted(book: { title: string }): string {
  return `“${book.title}”`;
}

function joinPt(parts: string[]): string {
  return parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join(', ')} e ${parts[parts.length - 1]}`;
}

/**
 * Resposta de recomendação no formato padrão, usada como referência no treinamento e como resposta
 * substituta quando a validação rejeita a resposta do modelo.
 *
 * @param variant seleciona a variação da introdução e do fechamento.
 */
export function recommendationAnswer(profile: PurchaseProfile, picks: Book[], variant: number): string {
  if (picks.length === 0) {
    return 'Você já comprou todos os livros do nosso catálogo! Assim que chegarem novidades das suas categorias favoritas, eu te aviso por aqui.';
  }
  const [first, second] = picks;
  const topCategory = profile.categories[0]?.name;
  const topAuthor = profile.authors[0]?.name;

  let intro: string;
  if (profile.books.length === 0) {
    intro = 'Como você ainda não comprou com a gente, vou indicar um dos queridinhos da loja:';
  } else if (variant % 3 === 0 || !topCategory) {
    intro = `Como você comprou ${joinPt(profile.books.slice(0, 2).map(quoted))}, acho que vai gostar de`;
  } else if (variant % 3 === 1) {
    intro = `Pelo seu histórico de compras, com destaque para ${topCategory}, recomendo`;
  } else {
    intro = `Você costuma ler ${topCategory}${topAuthor ? ` e já levou livros de ${topAuthor}` : ''}, então minha sugestão é`;
  }

  const main = `${quoted(first)}, de ${first.author} (${first.category}, ${formatBRL(first.price)}). ${first.synopsis}`;
  const extra = second ? ` Outra boa opção é ${quoted(second)}, de ${second.author}.` : '';
  return `${intro} ${main}${extra} ${CLOSINGS[variant % CLOSINGS.length]}`;
}

/** Perguntas de busca e dúvidas com respostas extraídas do catálogo. */
function catalogQuestions(catalog: Book[]): [string, string][] {
  const pairs: [string, string][] = [];
  const list = (books: Book[]) => joinPt(books.map(book => `${quoted(book)}, de ${book.author}`));

  // Uma pergunta por livro, alternando o tipo, para não inflar o dataset com exemplos redundantes
  catalog.forEach((book, index) => {
    pairs.push(index % 2 === 0
      ? [
        `Quem escreveu ${book.title}?`,
        `${quoted(book)} foi escrito por ${book.author} e publicado em ${book.year} pela ${book.publisher}. ` +
        `É um livro de ${book.category}, com ${book.pageCount} páginas, e custa ${formatBRL(book.price)}.`,
      ]
      : [
        `Do que fala o livro ${book.title}?`,
        `${quoted(book)}, de ${book.author} (${book.category}): ${book.synopsis} Ele custa ${formatBRL(book.price)}. ` +
        'Quer que eu indique outros parecidos?',
      ]);
  });

  const categories = [...new Set(catalog.map(book => book.category))];
  for (const category of categories) {
    const books = catalog.filter(book => book.category === category);
    pairs.push([
      `Quais livros de ${category.toLowerCase()} vocês têm?`,
      `Temos estes livros de ${category}: ${list(books)}. Quer que eu indique um deles com base nas suas compras?`,
    ]);
  }

  const authors = [...new Set(catalog.map(book => book.author))];
  for (const author of authors) {
    const books = catalog.filter(book => book.author === author);
    if (books.length < 2) continue;
    pairs.push([`Vocês têm livros de ${author}?`, `Sim! De ${author} temos ${list(books)}.`]);
  }

  pairs.push(
    ['Como funciona o frete?',
      'O frete é a taxa da região do estado de entrega mais R$ 4,00 por kg dos livros. O valor aparece no carrinho assim que você informa o endereço.'],
    ['Como faço para trocar um livro?',
      'Depois que o pedido for entregue, é só abrir "Meus Pedidos" e solicitar a troca do item. Se a troca for aprovada, você recebe um cupom de troca.'],
    ['Quais formas de pagamento vocês aceitam?',
      'Aceitamos cartão de crédito, inclusive mais de um cartão na mesma compra, e cupons de troca ou promocionais.'],
  );
  return pairs;
}
