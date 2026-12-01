// Gera um cupom de troca (RF0037) para um cliente, usado na preparação do roteiro da entrega final:
// o cliente cadastrado no vídeo é novo e precisa de um cupom de troca disponível na primeira compra.
// Uso: npm run cupom:troca -- <código ou e-mail do cliente> <valor>
//   ex.: npm run cupom:troca -- maria@email.com 50
// O cupom é gravado com o mesmo formato dos cupons gerados por uma troca aprovada (tipo EXCHANGE).
import pg from 'pg';

process.loadEnvFile(new URL('../.env', import.meta.url));

const [customerArg, valueArg] = process.argv.slice(2);
const value = Number(String(valueArg ?? '').replace(',', '.'));
if (!customerArg || !Number.isFinite(value) || value <= 0) {
  console.error('Uso: npm run cupom:troca -- <código ou e-mail do cliente> <valor>');
  process.exit(1);
}

const client = new pg.Client({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

try {
  await client.connect();
  const byId = /^\d+$/.test(customerArg);
  const { rows } = await client.query(
    `select id, name, email from customers where ${byId ? 'id = $1' : 'lower(email) = lower($1)'}`,
    [byId ? Number(customerArg) : customerArg],
  );
  if (rows.length === 0) {
    console.error(`Cliente não encontrado: ${customerArg}`);
    process.exit(1);
  }
  const customer = rows[0];
  const code = `TROCA-${customer.id}-${Date.now().toString().slice(-6)}`;
  await client.query(
    `insert into coupons (code, type, value, "isUsed", "expirationDate", "customerId") values ($1, 'EXCHANGE', $2, false, null, $3)`,
    [code, value.toFixed(2), customer.id],
  );
  console.log(`Cupom de troca ${code} de R$ ${value.toFixed(2).replace('.', ',')} criado para ${customer.name} (código ${customer.id}, ${customer.email}).`);
} catch (error) {
  console.error(`Não foi possível criar o cupom: ${error.message}`);
  process.exitCode = 1;
} finally {
  await client.end();
}
