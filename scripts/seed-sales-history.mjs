// Massa de dados para a análise de vendas (RF0055): compras de várias categorias, em 12 meses
// (nov/2025 a out/2026) e com status distintos (ENTREGUE e outros).
// Uso: npm run seed:vendas   (usa o banco do .env; pode ser executado de novo, recria a massa)
// As datas abaixo estão no horário de Brasília e são gravadas em UTC, como as compras feitas pelo site.
import pg from 'pg';
import bcrypt from 'bcrypt';

process.loadEnvFile(new URL('../.env', import.meta.url));

const CUSTOMER = { name: 'Massa de Vendas', email: 'massa.vendas@bomcapitulo.com', cpf: '99988877766' };

// Livros do catálogo (id, título, preço) agrupados por categoria
const BOOKS = {
  'Ficção': [{ bookId: 1, title: 'The Great Gatsby', unitPrice: 32.5 }, { bookId: 8, title: 'A Biblioteca da Meia-Noite', unitPrice: 44.9 }],
  'Suspense': [{ bookId: 3, title: 'Verity', unitPrice: 36.4 }, { bookId: 6, title: 'A Empregada', unitPrice: 39.9 }],
  'Finanças': [{ bookId: 7, title: 'A Psicologia Financeira', unitPrice: 36.8 }],
  'Autoajuda': [{ bookId: 9, title: 'Mulheres que Correm com os Lobos', unitPrice: 54.9 }, { bookId: 10, title: 'As 48 Leis do Poder', unitPrice: 49.9 }],
  'Clássico': [{ bookId: 11, title: 'O Pequeno Príncipe', unitPrice: 19.5 }],
};

const ADDRESS = {
  identifierName: 'Casa', residenceType: 'Casa', streetType: 'Rua', street: 'das Flores', number: '123',
  neighborhood: 'Centro', zipCode: '01001000', city: 'São Paulo', state: 'SP', country: 'Brasil',
};

// Quantas unidades de cada categoria são vendidas (e entregues) em cada mês, para as linhas variarem
const MONTHS = [
  '2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04',
  '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10',
];
const DELIVERED_PER_MONTH = {
  'Ficção':    [3, 5, 2, 4, 6, 3, 4, 5, 2, 6, 4, 5],
  'Suspense':  [2, 4, 3, 1, 2, 5, 3, 2, 4, 3, 5, 2],
  'Finanças':  [1, 0, 2, 1, 0, 1, 2, 0, 1, 2, 1, 3],
  'Autoajuda': [0, 2, 1, 0, 3, 1, 0, 2, 1, 0, 2, 1],
  'Clássico':  [4, 6, 1, 2, 1, 2, 3, 1, 2, 4, 1, 2],
};
// Compras em outros status (não entram na análise): status e categoria, um por mês
const OTHER_STATUSES = ['IN_TRANSIT', 'APPROVED', 'REJECTED', 'EXCHANGED'];

const round = value => Math.round(value * 100) / 100;

function order(items, status, createdAt) {
  const subtotal = round(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
  return {
    status, createdAt, items, subtotal, freight: 0, total: subtotal,
    payments: [{ method: 'CREDIT_CARD', amount: subtotal, brand: 'Visa', lastFourDigits: '1111' }],
    statusReason: status === 'REJECTED' ? 'Cartão final 0000 recusado pela operadora' : null,
  };
}

const orders = [];
MONTHS.forEach((month, index) => {
  // Compras ENTREGUE: uma por categoria, alternando os livros da categoria
  for (const [category, books] of Object.entries(BOOKS)) {
    const quantity = DELIVERED_PER_MONTH[category][index];
    if (quantity === 0) continue;
    const book = books[index % books.length];
    orders.push(order([{ ...book, quantity }], 'DELIVERED', `${month}-${String(5 + (index % 20)).padStart(2, '0')} 10:00`));
  }
  // Uma compra em outro status, em categoria diferente a cada mês
  const categories = Object.keys(BOOKS);
  const book = BOOKS[categories[index % categories.length]][0];
  orders.push(order([{ ...book, quantity: 2 }], OTHER_STATUSES[index % OTHER_STATUSES.length], `${month}-15 16:00`));
});

const client = new pg.Client({
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT ?? 5432),
  user: process.env.DB_USER, password: process.env.DB_PASS, database: process.env.DB_NAME,
});

await client.connect();
try {
  await client.query('BEGIN');

  let { rows: [customer] } = await client.query('SELECT id FROM customers WHERE email = $1', [CUSTOMER.email]);
  if (!customer) {
    const passwordHash = await bcrypt.hash('Senha@123', 10);
    ({ rows: [customer] } = await client.query(
      `INSERT INTO customers (name, email, cpf, gender, "birthDate", "passwordHash", "isActive")
       VALUES ($1, $2, $3, 'Feminino', '1990-01-01', $4, true) RETURNING id`,
      [CUSTOMER.name, CUSTOMER.email, CUSTOMER.cpf, passwordHash],
    ));
  }

  // Recria a massa: remove as compras anteriores deste cliente
  await client.query('DELETE FROM exchange_requests WHERE "customerId" = $1', [customer.id]);
  await client.query('DELETE FROM orders WHERE "customerId" = $1', [customer.id]);

  for (const o of orders) {
    await client.query(
      `INSERT INTO orders (status, "statusReason", subtotal, freight, total, items, "deliveryAddress", payments,
                           "generatedCouponCode", "customerId", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NULL, $9,
               ($10::timestamp AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'UTC',
               ($10::timestamp AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'UTC')`,
      [o.status, o.statusReason, o.subtotal, o.freight, o.total, JSON.stringify(o.items),
        JSON.stringify(ADDRESS), JSON.stringify(o.payments), customer.id, o.createdAt],
    );
  }

  await client.query('COMMIT');

  const delivered = orders.filter(o => o.status === 'DELIVERED').length;
  console.log(`Cliente "${CUSTOMER.name}" (código ${customer.id}): ${orders.length} compras criadas ` +
    `de nov/2025 a out/2026 — ${delivered} ENTREGUE e ${orders.length - delivered} em outros status.`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('Não foi possível criar a massa de dados:', error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
