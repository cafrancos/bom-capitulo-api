import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { createTestApp, shop, Http, withoutLogin } from './helpers';

// Controle de acesso: pedidos, trocas, estoque, parâmetros e log de transações são do perfil administrador.
// Sem login a API responde 401; com o login de um cliente, 403.
describe('Acesso às rotas do administrador (e2e)', () => {
  let app: INestApplication<App>;
  let http: Http;
  let customerToken: string;
  let adminToken: string;

  const routes: [string, 'get' | 'post' | 'patch', string, object][] = [
    ['consulta de pedidos', 'get', '/admin/orders', {}],
    ['detalhe de um pedido', 'get', '/admin/orders/1', {}],
    ['validação do pagamento', 'post', '/admin/orders/1/payment-validation', {}],
    ['despacho do pedido', 'patch', '/admin/orders/1/dispatch', {}],
    ['confirmação da entrega', 'patch', '/admin/orders/1/deliver', {}],
    ['consulta de trocas', 'get', '/admin/exchanges', {}],
    ['autorização da troca', 'patch', '/admin/exchanges/1/authorize', {}],
    ['recebimento da troca', 'patch', '/admin/exchanges/1/receive', { returnToStock: true }],
    ['posição do estoque', 'get', '/admin/stock', {}],
    ['entrada em estoque', 'post', '/admin/stock/1/entries', { quantity: 1, costValue: 1, supplierId: 1, entryDate: '2026-01-01' }],
    ['ajuste de estoque', 'patch', '/admin/stock/1', { quantity: 1 }],
    ['consulta dos parâmetros', 'get', '/admin/settings', {}],
    ['alteração dos parâmetros', 'patch', '/admin/settings', { cartReservationSeconds: 1800 }],
    ['log de transações', 'get', '/admin/transaction-logs', {}],
  ];

  beforeAll(async () => {
    ({ app, http } = await createTestApp());
    const loja = shop(http);
    const customerId = await loja.createCustomer('80000000001', 'acesso@teste.com');
    customerToken = (await http.post('/customers/login').send({ id: customerId, password: 'Senha@123' }).expect(201)).body.token;
    adminToken = (await http.post('/admin/login').send({ username: 'admin', password: 'Admin@123' }).expect(200)).body.token;
  });

  afterAll(async () => {
    await app.close();
  });

  it.each(routes)('%s: sem login responde 401', async (_name, method, url, body) => {
    const response = await http[method](url).set(withoutLogin).send(body).expect(401);
    expect(response.body.message).toBe('Faça login como administrador para acessar');
  });

  it.each(routes)('%s: cliente logado responde 403', async (_name, method, url, body) => {
    const response = await http[method](url).set('Authorization', `Bearer ${customerToken}`).send(body).expect(403);
    expect(response.body.message).toBe('Acesso permitido somente ao administrador');
  });

  it('o administrador logado consulta pedidos, trocas, estoque, parâmetros e log', async () => {
    for (const url of ['/admin/orders', '/admin/exchanges', '/admin/stock', '/admin/settings', '/admin/transaction-logs']) {
      await http.get(url).set('Authorization', `Bearer ${adminToken}`).expect(200);
    }
  });
});
