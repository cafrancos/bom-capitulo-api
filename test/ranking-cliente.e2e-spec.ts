import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { createTestApp, shop, Http } from './helpers';

// RN0027 - ranking numérico do cliente pelo perfil de compras (valor gasto e frequência das compras efetivadas)
describe('Ranking do cliente (e2e)', () => {
  let app: INestApplication<App>;
  let http: Http;
  let dataSource: DataSource;
  let adminToken: string;
  const ids: Record<'frequente' | 'unica' | 'reprovada', number> = { frequente: 0, unica: 0, reprovada: 0 };
  const tokens: Record<string, string> = {};

  const GATSBY = { bookId: 1, title: 'The Great Gatsby', unitPrice: 32.5 };

  beforeAll(async () => {
    ({ app, http } = await createTestApp());
    const loja = shop(http);
    dataSource = app.get(DataSource);
    await loja.replenishStock([1]);

    // Valor da compra com o frete para SP calculado pela API: R$ 10,00 + 0,5 kg por livro x R$ 4,00
    const orderTotal = (quantity: number) => GATSBY.unitPrice * quantity + 10 + 0.5 * quantity * 4;

    async function customerWithOrders(key: keyof typeof ids, cpf: string, orders: { quantity: number; status: string }[]) {
      const customerId = await loja.createCustomer(cpf, `ranking.${key}@teste.com`, `Ranking ${key}`);
      const addressId = await loja.createAddress(customerId);
      const cardId = await loja.createCard(customerId, '5555444433334242');
      for (const order of orders) {
        const id = await loja.placeOrder(customerId, {
          items: [{ ...GATSBY, quantity: order.quantity }], addressId,
          cardPayments: [{ creditCardId: cardId, amount: orderTotal(order.quantity) }],
        });
        await dataSource.query('UPDATE orders SET status = $1 WHERE id = $2', [order.status, id]);
      }
      ids[key] = customerId;
      tokens[key] = (await http.post('/customers/login').send({ id: customerId, password: 'Senha@123' }).expect(201)).body.token;
    }

    // frequente: 3 compras efetivadas de R$ 44,50 (livro + frete) = R$ 133,50 → 134 + 30 pontos = 164 pontos
    await customerWithOrders('frequente', '71000000001', [
      { quantity: 1, status: 'DELIVERED' }, { quantity: 1, status: 'DELIVERED' }, { quantity: 1, status: 'IN_TRANSIT' },
    ]);
    // unica: 1 compra entregue de R$ 79,00 (R$ 65,00 + R$ 14,00 de frete) = 79 + 10 = 89 pontos
    await customerWithOrders('unica', '71000000002', [{ quantity: 2, status: 'DELIVERED' }]);
    // reprovada: compra REPROVADA e compra EM PROCESSAMENTO não contam = 0 pontos
    await customerWithOrders('reprovada', '71000000003', [{ quantity: 4, status: 'REJECTED' }, { quantity: 4, status: 'PROCESSING' }]);

    adminToken = (await http.post('/admin/login').send({ username: 'admin', password: 'Admin@123' }).expect(200)).body.token;
  });

  afterAll(async () => {
    await app.close();
  });

  const adminRanking = async () =>
    (await http.get('/admin/customers/ranking').set('Authorization', `Bearer ${adminToken}`).expect(200)).body as
      { customerId: number; position: number; score: number; purchases: number; totalSpent: number; totalCustomers: number }[];

  it('pontua o valor gasto e a quantidade de compras efetivadas', async () => {
    const ranking = await adminRanking();
    const of = (key: keyof typeof ids) => ranking.find(item => item.customerId === ids[key])!;
    expect(of('frequente')).toMatchObject({ score: 164, purchases: 3, totalSpent: 133.5 });
    expect(of('unica')).toMatchObject({ score: 89, purchases: 1, totalSpent: 79 });
    // compras reprovadas e em processamento não entram no perfil de compras
    expect(of('reprovada')).toMatchObject({ score: 0, purchases: 0, totalSpent: 0 });
  });

  it('a posição segue a pontuação: maior pontuação, melhor colocação', async () => {
    const ranking = await adminRanking();
    const position = (key: keyof typeof ids) => ranking.find(item => item.customerId === ids[key])!.position;
    expect(position('frequente')).toBeLessThan(position('unica'));
    expect(position('unica')).toBeLessThan(position('reprovada'));
    // a lista vem ordenada pela posição e informa o total de clientes do ranking
    expect(ranking.map(item => item.position)).toEqual([...ranking.map(item => item.position)].sort((a, b) => a - b));
    expect(ranking.every(item => item.totalCustomers === ranking.length)).toBe(true);
  });

  it('o cliente consulta o próprio ranking, mas não o de outro cliente', async () => {
    const own = await http.get(`/customers/${ids.unica}/ranking`).set('Authorization', `Bearer ${tokens.unica}`).expect(200);
    expect(own.body).toMatchObject({ customerId: ids.unica, score: 89 });
    expect(own.body.position).toBeGreaterThan(0);
    await http.get(`/customers/${ids.frequente}/ranking`).set('Authorization', `Bearer ${tokens.unica}`).expect(403);
  });

  it('a lista completa é somente do administrador', async () => {
    await http.get('/admin/customers/ranking').expect(401);
    await http.get('/admin/customers/ranking').set('Authorization', `Bearer ${tokens.unica}`).expect(403);
  });
});
