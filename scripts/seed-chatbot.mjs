// Massa de dados do chatbot (RNF0044): clientes com históricos de compras distintos e avaliações
// registradas no chat, em quantidade suficiente para o ajuste fino do modelo.
// Uso: npm run seed:chatbot   (usa o banco do .env; pode ser executado de novo, recria a massa)
// Execute com as tabelas já criadas (suba a API ao menos uma vez antes).
import pg from 'pg';
import bcrypt from 'bcrypt';

process.loadEnvFile(new URL('../.env', import.meta.url));

// Catálogo resumido (mesmos dados de src/book/book-catalog.ts)
const BOOKS = {
  1: { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Ficção', price: 32.5, synopsis: 'A novel set in the Jazz Age that tells the story of Jay Gatsby and his unrequited love for Daisy Buchanan.' },
  2: { title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Ficção', price: 23.4, synopsis: 'A gripping tale of racial injustice and childhood innocence in the American South.' },
  3: { title: 'Verity', author: 'Colleen Hoover', category: 'Suspense', price: 36.4, synopsis: 'Uma escritora contratada para terminar a série de uma colega incapacitada encontra revelações perturbadoras num manuscrito escondido.' },
  4: { title: 'A Cabeça do Santo', author: 'Socorro Acioli', category: 'Ficção', price: 28.6, synopsis: 'Um jovem descobre o dom de ouvir as preces das mulheres para Santo Antônio, numa jornada pelo sertão do Ceará.' },
  5: { title: 'Nunca Minta', author: 'Freida McFadden', category: 'Suspense', price: 33.8, synopsis: 'Um thriller que entrelaça passado e presente em uma história repleta de mistérios e revelações surpreendentes.' },
  6: { title: 'A Empregada', author: 'Freida McFadden', category: 'Suspense', price: 35.1, synopsis: 'Um thriller psicológico sobre uma empregada doméstica que esconde um segredo capaz de mudar tudo.' },
  7: { title: 'A Psicologia Financeira', author: 'Morgan Housel', category: 'Finanças', price: 36.8, synopsis: 'Lições atemporais sobre riqueza, ganância e felicidade, mostrando como o comportamento pesa mais que o conhecimento técnico nas finanças.' },
  8: { title: 'A Biblioteca da Meia-Noite', author: 'Matt Haig', category: 'Ficção', price: 31.2, synopsis: 'Entre a vida e a morte existe uma biblioteca, e cada livro nela dá a chance de experimentar como teria sido viver de outra forma.' },
  9: { title: 'Mulheres que Correm com os Lobos', author: 'Clarissa Pinkola Estés', category: 'Autoajuda', price: 49.4, synopsis: 'Clássico sobre o arquétipo da Mulher Selvagem e o resgate do instinto feminino através de mitos e histórias.' },
  10: { title: 'As 48 Leis do Poder', author: 'Robert Greene', category: 'Autoajuda', price: 44.2, synopsis: 'Um guia sobre estratégia e poder, reunindo lições históricas sobre como pessoas bem-sucedidas alcançam e mantêm influência.' },
  11: { title: 'O Pequeno Príncipe', author: 'Antoine de Saint-Exupéry', category: 'Clássico', price: 19.5, synopsis: 'A história do pequeno príncipe que viaja pelo universo e aprende sobre amor, amizade e o essencial invisível aos olhos.' },
  12: { title: 'Mulher em Queda', author: 'Colleen Hoover', category: 'Suspense', price: 39, synopsis: 'Lançamento recente da autora best-seller mundial, mesclando relacionamento intenso, segredos do passado e reviravoltas.' },
};

// Cada cliente: compras em ordem cronológica (livros de cada compra) e, para o feedback do chat,
// livros que combinam com o perfil (avaliados como úteis) e que não combinam (avaliados como não úteis)
const CUSTOMERS = [
  { name: 'Ana Suspense', email: 'ana.suspense@bomcapitulo.com', cpf: '90000000001', gender: 'Feminino',
    orders: [[3], [6], [5], [3, 6]], good: [12, 5], bad: [7, 11],
    // Clientes da apresentação: mais compras com os livros do catálogo ampliado (npm run seed:livros).
    // Alguns livros das categorias preferidas ficam de fora, para o chatbot ter o que recomendar.
    extraOrders: [
      ['Garota Exemplar'], ['A Garota no Trem', 'Caixa de Pássaros'], ['A Paciente Silenciosa'],
      ['O Silêncio dos Inocentes'], ['Os Homens que Não Amavam as Mulheres', 'Boneco de Neve'], ['O Iluminado'],
    ] },
  { name: 'Bruno Finanças', email: 'bruno.financas@bomcapitulo.com', cpf: '90000000002', gender: 'Masculino',
    orders: [[7], [10], [7]], good: [9, 10], bad: [3, 12],
    extraOrders: [
      ['Pai Rico, Pai Pobre'], ['O Homem Mais Rico da Babilônia', 'Me Poupe!'], ['Do Mil ao Milhão'],
      ['Hábitos Atômicos'], ['O Poder do Hábito', 'Os Segredos da Mente Milionária'], ['A Marca da Vitória'],
    ] },
  { name: 'Carla Clássicos', email: 'carla.classicos@bomcapitulo.com', cpf: '90000000003', gender: 'Feminino',
    orders: [[11], [1], [2], [11, 1]], good: [4, 8], bad: [10, 6] },
  { name: 'Diego Ficção', email: 'diego.ficcao@bomcapitulo.com', cpf: '90000000004', gender: 'Masculino',
    orders: [[8], [4], [1, 8]], good: [2, 11], bad: [7, 5] },
  { name: 'Elisa Hoover', email: 'elisa.hoover@bomcapitulo.com', cpf: '90000000005', gender: 'Feminino',
    orders: [[3], [12], [3, 12]], good: [6, 5], bad: [9, 2] },
  { name: 'Fábio Autoajuda', email: 'fabio.autoajuda@bomcapitulo.com', cpf: '90000000006', gender: 'Masculino',
    orders: [[9], [10], [9, 7]], good: [7, 11], bad: [6, 3] },
  { name: 'Gabriela Thrillers', email: 'gabriela.thrillers@bomcapitulo.com', cpf: '90000000007', gender: 'Feminino',
    orders: [[6], [5], [8], [6, 5]], good: [3, 12], bad: [10, 7] },
  { name: 'Henrique Investidor', email: 'henrique.investidor@bomcapitulo.com', cpf: '90000000008', gender: 'Masculino',
    orders: [[7], [11], [10], [7, 10]], good: [9, 1], bad: [12, 6] },
];

// Clientes da apresentação (com extraOrders): as compras são completadas até este total com livros das categorias deles
const TARGET_ORDERS = 20;
// Livros de cada categoria preferida que o cliente nunca compra, para o chatbot ter o que recomendar
const RESERVED_PER_CATEGORY = 2;

const ADDRESS = {
  identifierName: 'Casa', residenceType: 'Casa', streetType: 'Rua', street: 'das Flores', number: '123',
  neighborhood: 'Centro', zipCode: '01001000', city: 'São Paulo', state: 'SP', country: 'Brasil',
};

const round = value => Math.round(value * 100) / 100;
const brl = value => `R$ ${value.toFixed(2).replace('.', ',')}`;
const pad = value => String(value).padStart(2, '0');

// Compras de mar/2026 a out/2026; avaliações no chat em nov/2026 (depois das compras)
function orderDate(customerIndex, orderIndex) {
  return `2026-${pad(3 + orderIndex * 2)}-${pad(3 + customerIndex * 3)} 10:00`;
}
function messageDate(customerIndex, messageIndex) {
  return `2026-11-${pad(1 + messageIndex * 2)} ${pad(9 + customerIndex)}:00`;
}

function recommend(id, intro) {
  const book = BOOKS[id];
  return `${intro} “${book.title}”, de ${book.author} (${book.category}, ${brl(book.price)}). ${book.synopsis}`;
}

// Conversas avaliadas pelo cliente: respostas alinhadas ao perfil são úteis; as demais, não úteis
function messagesFor(customer) {
  const [good1, good2] = customer.good;
  const [bad1, bad2] = customer.bad;
  const lastBought = BOOKS[customer.orders[customer.orders.length - 1][0]];
  return [
    { question: 'Me recomenda um livro?', ids: [good1], feedback: 'USEFUL',
      answer: recommend(good1, 'Pelo que você costuma comprar, recomendo') + ' Quer saber mais?' },
    { question: 'Tem alguma novidade pra mim?', ids: [bad1], feedback: 'NOT_USEFUL',
      answer: recommend(bad1, 'Uma novidade que está saindo bastante é') },
    { question: 'Quero mais uma sugestão.', ids: [good2], feedback: 'USEFUL',
      answer: recommend(good2, 'Combinando com as suas últimas compras, outra boa opção é') + ' Posso ajudar em algo mais?' },
    { question: 'O que mais você indica?', ids: [bad2], feedback: 'NOT_USEFUL',
      answer: recommend(bad2, 'Você pode gostar de') },
    { question: `Do que fala o livro ${lastBought.title}?`, ids: [Number(customer.orders[customer.orders.length - 1][0])], feedback: 'USEFUL',
      answer: `“${lastBought.title}”, de ${lastBought.author} (${lastBought.category}): ${lastBought.synopsis} Ele custa ${brl(lastBought.price)}.` },
  ];
}

const client = new pg.Client({
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT ?? 5432),
  user: process.env.DB_USER, password: process.env.DB_PASS, database: process.env.DB_NAME,
});

const toUtc = index => `($${index}::timestamp AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'UTC'`;

await client.connect();
try {
  await client.query('BEGIN');
  const passwordHash = await bcrypt.hash('Senha@123', 10);
  const summary = [];
  let totalOrders = 0;
  let totalMessages = 0;

  for (const [customerIndex, data] of CUSTOMERS.entries()) {
    let { rows: [customer] } = await client.query('SELECT id FROM customers WHERE email = $1', [data.email]);
    if (!customer) {
      ({ rows: [customer] } = await client.query(
        `INSERT INTO customers (name, email, cpf, gender, "birthDate", "passwordHash", "isActive")
         VALUES ($1, $2, $3, $4, '1995-05-10', $5, true) RETURNING id`,
        [data.name, data.email, data.cpf, data.gender, passwordHash],
      ));
    }

    // Recria a massa: remove as conversas e compras anteriores deste cliente
    await client.query('DELETE FROM chat_messages WHERE "customerId" = $1', [customer.id]);
    await client.query('DELETE FROM exchange_requests WHERE "customerId" = $1', [customer.id]);
    await client.query('DELETE FROM orders WHERE "customerId" = $1', [customer.id]);

    for (const [orderIndex, bookIds] of data.orders.entries()) {
      const items = bookIds.map(id => ({ bookId: id, title: BOOKS[id].title, unitPrice: BOOKS[id].price, quantity: 1 }));
      const total = round(items.reduce((sum, item) => sum + item.unitPrice, 0));
      await client.query(
        `INSERT INTO orders (status, subtotal, freight, total, items, "deliveryAddress", payments,
                             "generatedCouponCode", "customerId", "createdAt", "updatedAt")
         VALUES ('DELIVERED', $1, 0, $1, $2, $3, $4, NULL, $5, ${toUtc(6)}, ${toUtc(6)})`,
        [total, JSON.stringify(items), JSON.stringify(ADDRESS),
          JSON.stringify([{ method: 'CREDIT_CARD', amount: total, brand: 'Visa', lastFourDigits: '1111' }]),
          customer.id, orderDate(customerIndex, orderIndex)],
      );
      totalOrders++;
    }

    // Compras com os livros do catálogo ampliado, de janeiro a junho de 2026
    const extraCategories = new Set();
    for (const [orderIndex, titles] of (data.extraOrders ?? []).entries()) {
      const { rows: books } = await client.query('SELECT id, title, price, "mainCategory" FROM books WHERE title = ANY($1)', [titles]);
      if (books.length !== titles.length) {
        throw new Error(`livros não encontrados (${titles.join(', ')}): rode antes "npm run seed:livros"`);
      }
      books.forEach(book => extraCategories.add(book.mainCategory));
      const items = books.map(book => ({ bookId: book.id, title: book.title, unitPrice: Number(book.price), quantity: 1 }));
      const total = round(items.reduce((sum, item) => sum + item.unitPrice, 0));
      await client.query(
        `INSERT INTO orders (status, subtotal, freight, total, items, "deliveryAddress", payments,
                             "generatedCouponCode", "customerId", "createdAt", "updatedAt")
         VALUES ('DELIVERED', $1, 0, $1, $2, $3, $4, NULL, $5, ${toUtc(6)}, ${toUtc(6)})`,
        [total, JSON.stringify(items), JSON.stringify(ADDRESS),
          JSON.stringify([{ method: 'CREDIT_CARD', amount: total, brand: 'Visa', lastFourDigits: '1111' }]),
          customer.id, `2026-${pad(1 + orderIndex)}-${pad(12 + customerIndex)} 15:00`],
      );
      totalOrders++;
    }

    // Clientes da apresentação: completa até TARGET_ORDERS compras com livros das categorias deles (algumas são recompras)
    const { rows: bought } = await client.query(
      `SELECT DISTINCT (item->>'bookId')::int AS id FROM orders o CROSS JOIN LATERAL jsonb_array_elements(o.items) item WHERE o."customerId" = $1`,
      [customer.id],
    );
    const boughtIds = new Set(bought.map(row => row.id));
    const preferred = [...new Set([...data.orders.flat().map(id => BOOKS[id].category), ...extraCategories])];
    const { rows: pool } = await client.query(
      'SELECT id, title, price, "mainCategory" FROM books WHERE active = true AND "mainCategory" = ANY($1) ORDER BY id', [preferred],
    );
    const reserved = new Set(preferred.flatMap(category => pool
      .filter(book => book.mainCategory === category && !boughtIds.has(book.id))
      .slice(-RESERVED_PER_CATEGORY).map(book => book.id)));
    const candidates = pool.filter(book => !reserved.has(book.id));
    const missing = data.extraOrders ? TARGET_ORDERS - data.orders.length - data.extraOrders.length : 0;
    for (let index = 0; index < missing && candidates.length > 0; index++) {
      const books = [candidates[(index * 3 + customerIndex) % candidates.length]];
      if (index % 3 === 2 && candidates.length > 1) books.push(candidates[(index * 3 + customerIndex + 1) % candidates.length]);
      const items = books.map(book => ({ bookId: book.id, title: book.title, unitPrice: Number(book.price), quantity: 1 }));
      const total = round(items.reduce((sum, item) => sum + item.unitPrice, 0));
      // de janeiro a outubro de 2026, espalhadas pelo mês
      const date = `2026-${pad(1 + (index % 10))}-${pad(2 + ((index * 5 + customerIndex) % 26))} 11:00`;
      await client.query(
        `INSERT INTO orders (status, subtotal, freight, total, items, "deliveryAddress", payments,
                             "generatedCouponCode", "customerId", "createdAt", "updatedAt")
         VALUES ('DELIVERED', $1, 0, $1, $2, $3, $4, NULL, $5, ${toUtc(6)}, ${toUtc(6)})`,
        [total, JSON.stringify(items), JSON.stringify(ADDRESS),
          JSON.stringify([{ method: 'CREDIT_CARD', amount: total, brand: 'Visa', lastFourDigits: '1111' }]),
          customer.id, date],
      );
      totalOrders++;
    }

    for (const [messageIndex, message] of messagesFor(data).entries()) {
      const date = messageDate(customerIndex, messageIndex);
      await client.query(
        `INSERT INTO chat_messages ("customerId", "sessionId", question, answer, "recommendedBookIds", model,
                                    "trainingRunId", feedback, "feedbackAt", "createdAt")
         VALUES ($1, 'massa-de-dados', $2, $3, $4, 'gemini-2.5-flash', NULL, $5, ${toUtc(6)}, ${toUtc(6)})`,
        [customer.id, message.question, message.answer, JSON.stringify(message.ids), message.feedback, date],
      );
      totalMessages++;
    }

    const categories = [...new Set([...data.orders.flat().map(id => BOOKS[id].category), ...extraCategories])].join(', ');
    const { rows: [{ count: orderCount }] } = await client.query('SELECT COUNT(*) FROM orders WHERE "customerId" = $1', [customer.id]);
    summary.push(`  código ${customer.id} — ${data.name} (${categories}) — ${orderCount} compras`);
  }

  await client.query('COMMIT');
  console.log(`Massa do chatbot criada: ${CUSTOMERS.length} clientes, ${totalOrders} compras ENTREGUE e ` +
    `${totalMessages} respostas avaliadas no chat.\nClientes (senha Senha@123):\n${summary.join('\n')}`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('Não foi possível criar a massa de dados do chatbot:', error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
