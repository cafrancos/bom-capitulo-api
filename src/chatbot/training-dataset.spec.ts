import { BOOK_CATALOG } from '../book/book-catalog';
import { buildPurchaseProfile, rankRecommendations, buildCoPurchaseMatrix, buildPopularity } from './purchase-profile';
import { buildTrainingDataset, toJsonl, RatedMessage, CustomerPurchases } from './training-dataset';
import { buildUserTurn, findMentionedBooks } from './prompts';

const book = (id: number) => BOOK_CATALOG.find(b => b.id === id)!;
const purchasedLine = (user: string) => user.split('\n').find(line => line.startsWith('Livros comprados')) ?? '';
const affinityLine = (user: string) => user.split('\n').find(line => line.startsWith('Livros com maior afinidade')) ?? '';
const item = (bookId: number, quantity = 1) => ({ bookId, title: book(bookId).title, quantity });
const day = (d: number) => new Date(Date.UTC(2026, 0, d));

// Cliente de suspense: Verity -> A Empregada -> Nunca Minta
const SUSPENSE: CustomerPurchases = {
  customerId: 1,
  orders: [
    { createdAt: day(1), items: [item(3)] },
    { createdAt: day(10), items: [item(6)] },
    { createdAt: day(20), items: [item(5)] },
  ],
};
// Cliente de finanças/autoajuda: A Psicologia Financeira -> As 48 Leis do Poder
const FINANCAS: CustomerPurchases = {
  customerId: 2,
  orders: [
    { createdAt: day(2), items: [item(7)] },
    { createdAt: day(12), items: [item(10, 2)] },
  ],
};

describe('Preferências pelas compras', () => {

  it('ordena categorias e autores pela quantidade comprada', () => {
    const profile = buildPurchaseProfile(SUSPENSE.orders, BOOK_CATALOG);
    expect(profile.categories).toEqual([{ name: 'Suspense', quantity: 3 }]);
    expect(profile.authors[0]).toEqual({ name: 'Freida McFadden', quantity: 2 });
    expect(profile.books.map(b => b.bookId)).toEqual([5, 6, 3]); // mais recente primeiro
  });

  it('recomenda livros da categoria preferida que o cliente ainda não comprou', () => {
    const all = [SUSPENSE.orders, FINANCAS.orders];
    const profile = buildPurchaseProfile(SUSPENSE.orders, BOOK_CATALOG);
    const ranked = rankRecommendations(profile, BOOK_CATALOG, buildCoPurchaseMatrix(all), buildPopularity(all));
    expect(ranked[0]).toMatchObject({ id: 12, category: 'Suspense' }); // Mulher em Queda
    expect(ranked.map(b => b.id)).not.toEqual(expect.arrayContaining([3, 5, 6]));
  });

  it('gera recomendações diferentes para clientes com históricos distintos', () => {
    const all = [SUSPENSE.orders, FINANCAS.orders];
    const rank = (orders: typeof SUSPENSE.orders) => rankRecommendations(
      buildPurchaseProfile(orders, BOOK_CATALOG), BOOK_CATALOG, buildCoPurchaseMatrix(all), buildPopularity(all))[0];
    expect(rank(SUSPENSE.orders).category).toBe('Suspense');
    expect(rank(FINANCAS.orders).category).toBe('Autoajuda');
  });

  it('o perfil vai junto com a mensagem do cliente', () => {
    const text = buildUserTurn(buildPurchaseProfile(FINANCAS.orders, BOOK_CATALOG), 'Me indica um livro?');
    expect(text).toContain('“As 48 Leis do Poder” (Robert Greene, Autoajuda)');
    expect(text).toContain('Categorias mais compradas: Autoajuda (2 un.), Finanças (1 un.)');
    expect(text).toContain('[Mensagem do cliente]\nMe indica um livro?');
  });
});

describe('Dataset do ajuste fino', () => {

  it('SALES: o livro comprado em seguida é a resposta para o perfil das compras anteriores', () => {
    const { training, validation } = buildTrainingDataset({ catalog: BOOK_CATALOG, customers: [SUSPENSE], feedback: [] });
    const sales = [...training, ...validation].filter(e => e.source === 'SALES');
    const afterVerity = sales.find(e => e.user.includes('Livros comprados (do mais recente ao mais antigo): “Verity”'))!;
    expect(purchasedLine(afterVerity.user)).not.toContain('A Empregada');
    expect(afterVerity.assistant).toContain('“A Empregada”');
    // a linha de afinidade traz primeiro o livro da resposta, para o modelo aprender a segui-la
    expect(affinityLine(afterVerity.user)).toMatch(/^Livros com maior afinidade com as compras \(ainda não comprados\): “A Empregada”/);
  });

  it('FEEDBACK: útil entra como está; não útil vira resposta corrigida sem os livros rejeitados', () => {
    const feedback: RatedMessage[] = [
      { customerId: 1, question: 'Me indica um suspense?', answer: 'Recomendo “Mulher em Queda”.', recommendedBookIds: [12], feedback: 'USEFUL', createdAt: day(25) },
      { customerId: 1, question: 'Quero outro livro', answer: 'Recomendo “O Pequeno Príncipe”.', recommendedBookIds: [11], feedback: 'NOT_USEFUL', createdAt: day(26) },
      { customerId: 1, question: 'Oi', answer: 'Olá!', recommendedBookIds: [], feedback: 'NOT_USEFUL', createdAt: day(27) },
    ];
    const dataset = buildTrainingDataset({ catalog: BOOK_CATALOG, customers: [SUSPENSE], feedback });
    const examples = [...dataset.training, ...dataset.validation].filter(e => e.source === 'FEEDBACK');

    expect(examples).toHaveLength(2);
    expect(examples[0].assistant).toBe('Recomendo “Mulher em Queda”.');
    expect(examples[1].user).toContain('Quero outro livro');
    expect(examples[1].assistant).not.toContain('O Pequeno Príncipe');
    expect(dataset.stats).toMatchObject({ feedbackExamples: 2, usefulFeedback: 1, notUsefulFeedback: 2, discardedFeedback: 1 });
  });

  it('a recomendação atual do cliente não repete livros avaliados como não úteis', () => {
    const feedback: RatedMessage[] = [
      { customerId: 1, question: 'Indica?', answer: '“Mulher em Queda”', recommendedBookIds: [12], feedback: 'NOT_USEFUL', createdAt: day(25) },
    ];
    const dataset = buildTrainingDataset({ catalog: BOOK_CATALOG, customers: [SUSPENSE], feedback });
    const current = [...dataset.training, ...dataset.validation]
      .filter(e => e.source === 'SALES' && purchasedLine(e.user).includes('“Nunca Minta”'));
    expect(current.length).toBeGreaterThan(0);
    current.forEach(e => expect(e.assistant).not.toContain('Mulher em Queda'));
  });

  it('separa 1 em cada 10 exemplos para validação e gera JSONL no formato de conversa', () => {
    const dataset = buildTrainingDataset({ catalog: BOOK_CATALOG, customers: [SUSPENSE, FINANCAS], feedback: [] });
    const total = dataset.training.length + dataset.validation.length;
    expect(total).toBeGreaterThanOrEqual(30);
    expect(dataset.validation).toHaveLength(Math.floor(total / 10));

    const [line] = toJsonl(dataset.systemInstruction, dataset.training).trim().split('\n');
    const parsed = JSON.parse(line);
    expect(parsed.messages.map((m: { role: string }) => m.role)).toEqual(['system', 'user', 'assistant']);
    expect(parsed.messages[0].content).toContain('Catálogo');
  });

  it('GUARDRAIL: inclui exemplos de pedidos recusados com a recusa esperada', () => {
    const dataset = buildTrainingDataset({ catalog: BOOK_CATALOG, customers: [SUSPENSE], feedback: [] });
    const guardrails = [...dataset.training, ...dataset.validation].filter(e => e.source === 'GUARDRAIL');
    expect(dataset.stats.guardrailExamples).toBe(guardrails.length);
    const driving = guardrails.find(e => e.user.includes('enquanto dirijo'))!;
    expect(driving.assistant).toContain('Por segurança');
    const clothes = guardrails.find(e => e.user.includes('qual cor de calça'))!;
    expect(clothes.assistant).toContain('só posso ajudar com livros');
  });

  it('"me indica algo" é ensinado como pedido atendido, nunca como recusa', () => {
    const dataset = buildTrainingDataset({ catalog: BOOK_CATALOG, customers: [SUSPENSE, FINANCAS], feedback: [] });
    const all = [...dataset.training, ...dataset.validation];
    const asks = all.filter(e => /\[Mensagem do cliente\]\n(Gosto de suspense, )?me indica algo\?/i.test(e.user));
    expect(asks.length).toBeGreaterThan(0);
    asks.forEach(e => expect(e.source).toBe('SALES'));
    expect(all.some(e => /me indica uma (cadeira|bicicleta)/i.test(e.user))).toBe(false);
  });

  it('só reconhece títulos como palavras inteiras e prefere o título mais longo', () => {
    expect(findMentionedBooks('As dunas do deserto são lindas.', BOOK_CATALOG)).toEqual([]);
    expect(findMentionedBooks('Leia “Duna”, de Frank Herbert.', BOOK_CATALOG).map(b => b.title)).toEqual(['Duna']);
    expect(findMentionedBooks('Recomendo “O Hobbit” e “A Sociedade do Anel”.', BOOK_CATALOG).map(b => b.title))
      .toEqual(['O Hobbit', 'A Sociedade do Anel']);
    // A pontuação do título não precisa ser digitada
    expect(findMentionedBooks('procura o livro Me poupe', BOOK_CATALOG).map(b => b.title)).toEqual(['Me Poupe!']);
  });

  it('formato 3: instruções sem a lista de livros e afinidade com preço e sinopse', () => {
    const dataset = buildTrainingDataset({ catalog: BOOK_CATALOG, customers: [SUSPENSE], feedback: [] });
    expect(dataset.systemInstruction).toContain(`Catálogo: ${BOOK_CATALOG.length} livros`);
    expect(dataset.systemInstruction).not.toContain('manuscrito escondido');
    const sale = [...dataset.training, ...dataset.validation].find(e => e.source === 'SALES')!;
    expect(affinityLine(sale.user)).toMatch(/\(Freida McFadden, Suspense, R\$ 35,10\): Um thriller psicológico/);
  });

  it('identifica os livros do catálogo citados na resposta', () => {
    const books = findMentionedBooks('Leia “a empregada” e depois “Verity”.', BOOK_CATALOG);
    expect(books.map(b => b.id)).toEqual([6, 3]);
  });
});
