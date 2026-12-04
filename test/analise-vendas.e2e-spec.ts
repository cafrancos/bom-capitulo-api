import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { createTestApp, shop, Http } from './helpers';

// Análise do histórico de vendas por categoria — RF0055, RNF0043, RNF0011
// Critérios da atividade: comparação por categoria, somente administrador, agrupado por mês,
// somente compras ENTREGUE, valor total das vendas em reais.
describe('Análise de vendas (e2e)', () => {
  let app: INestApplication<App>;
  let http: Http;
  let loja: ReturnType<typeof shop>;
  let dataSource: DataSource;
  let adminToken: string;
  let customerToken: string;
  let inTransitOrderId: number;

  const GATSBY = { bookId: 1, title: 'The Great Gatsby', unitPrice: 32.5 };   // Ficção
  const VERITY = { bookId: 3, title: 'Verity', unitPrice: 36.4 };             // Suspense
  const PRINCIPE = { bookId: 11, title: 'O Pequeno Príncipe', unitPrice: 19.5 }; // Clássico
  const WEIGHT_KG: Record<number, number> = { 1: 0.5, 3: 0.4, 11: 0.25 };

  const history = (query: string, token = adminToken) =>
    http.get(`/admin/analytics/sales-history?${query}`).set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    ({ app, http } = await createTestApp());
    loja = shop(http);
    dataSource = app.get(DataSource);
    await loja.replenishStock([1, 3, 11]);

    const customerId = await loja.createCustomer('70000000001', 'analise@teste.com', 'Cliente Análise');
    const addressId = await loja.createAddress(customerId);
    const cardId = await loja.createCard(customerId, '5555444433334242');

    // Compra pela API e, em seguida, data e status ajustados no banco (massa de dados do período)
    async function sale(items: object[], status: string, createdAt: string): Promise<number> {
      // Livros + frete para SP calculado pela API (R$ 10,00 + R$ 4,00 por kg); o gráfico soma só os livros
      const books = items.reduce((sum: number, item: any) => sum + item.unitPrice * item.quantity, 0);
      const weight = items.reduce((sum: number, item: any) => sum + WEIGHT_KG[item.bookId] * item.quantity, 0);
      const amount = Math.round((books + 10 + Math.round(weight * 100) / 100 * 4) * 100) / 100;
      const id = await loja.placeOrder(customerId, {
        items, addressId, cardPayments: [{ creditCardId: cardId, amount }],
      });
      // createdAt informado no horário de Brasília e gravado em UTC, como faz o now() do banco
      await dataSource.query(
        `UPDATE orders SET status = $1, "createdAt" = ($2::timestamp AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'UTC'
          WHERE id = $3`,
        [status, createdAt, id],
      );
      return id;
    }

    // jan/2026: Ficção 65,00 (entregue) | Suspense 36,40 (entregue)
    await sale([{ ...GATSBY, quantity: 2 }], 'DELIVERED', '2026-01-10 10:00');
    await sale([{ ...VERITY, quantity: 1 }], 'DELIVERED', '2026-01-25 15:30');
    // fev/2026: Ficção 32,50 (entregue) + 97,50 EM TRANSPORTE (não conta)
    await sale([{ ...GATSBY, quantity: 1 }], 'DELIVERED', '2026-02-03 09:00');
    inTransitOrderId = await sale([{ ...GATSBY, quantity: 3 }], 'IN_TRANSIT', '2026-02-20 11:00');
    // mar/2026: Suspense 72,80 (entregue); compra com Ficção 32,50 + Suspense 36,40 (entregue);
    // Clássico 19,50 REPROVADA e 39,00 APROVADA (não contam)
    await sale([{ ...VERITY, quantity: 2 }], 'DELIVERED', '2026-03-05 14:00');
    await sale([{ ...GATSBY, quantity: 1 }, { ...VERITY, quantity: 1 }], 'DELIVERED', '2026-03-31 23:30');
    await sale([{ ...PRINCIPE, quantity: 1 }], 'REJECTED', '2026-03-12 10:00');
    await sale([{ ...PRINCIPE, quantity: 2 }], 'APPROVED', '2026-03-18 10:00');

    adminToken = (await http.post('/admin/login').send({ username: 'admin', password: 'Admin@123' }).expect(200)).body.token;
    customerToken = (await http.post('/customers/login').send({ id: customerId, password: 'Senha@123' }).expect(201)).body.token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Consulta do histórico (RF0055)', () => {

    it('1) uma categoria em período válido: valores mensais = soma das vendas ENTREGUE', async () => {
      const response = await history('start=2026-01-01&end=2026-03-31&categories=Ficção').expect(200);

      expect(response.body.months.map((month: { label: string }) => month.label)).toEqual(['jan/2026', 'fev/2026', 'mar/2026']);
      expect(response.body.series).toEqual([{ category: 'Ficção', values: [65, 32.5, 32.5], total: 130 }]);
    });

    it('2) compara duas ou mais categorias no período', async () => {
      const response = await history('start=2026-01-01&end=2026-03-31&categories=Ficção,Suspense,Clássico').expect(200);

      expect(response.body.series).toEqual([
        { category: 'Ficção', values: [65, 32.5, 32.5], total: 130 },
        { category: 'Suspense', values: [36.4, 0, 109.2], total: 145.6 },
        { category: 'Clássico', values: [0, 0, 0], total: 0 },
      ]);
    });

    it('4) alterar a data de início ou de fim gera um novo resultado', async () => {
      const fromFebruary = await history('start=2026-02-01&end=2026-03-31&categories=Ficção').expect(200);
      expect(fromFebruary.body.months.map((month: { key: string }) => month.key)).toEqual(['2026-02', '2026-03']);
      expect(fromFebruary.body.series[0].values).toEqual([32.5, 32.5]);

      const untilMarch30 = await history('start=2026-01-01&end=2026-03-30&categories=Ficção').expect(200);
      // a compra de 31/03 23:30 fica fora; a data de fim entra inteira (até 23:59)
      expect(untilMarch30.body.series[0].values).toEqual([65, 32.5, 0]);
    });

    it('5) compras com status diferente de ENTREGUE não são contabilizadas', async () => {
      const response = await history('start=2026-02-01&end=2026-03-31&categories=Ficção,Clássico').expect(200);

      // fev: 97,50 EM TRANSPORTE fora; mar: Clássico REPROVADA e APROVADA fora
      expect(response.body.series).toEqual([
        { category: 'Ficção', values: [32.5, 32.5], total: 65 },
        { category: 'Clássico', values: [0, 0], total: 0 },
      ]);
    });

    it('6) compra que passa a ENTREGUE dentro do período aparece na consulta seguinte', async () => {
      await http.patch(`/admin/orders/${inTransitOrderId}/deliver`).expect(200);

      const response = await history('start=2026-02-01&end=2026-02-28&categories=Ficção').expect(200);
      expect(response.body.series[0].values).toEqual([130]);
    });
  });

  describe('Validação do período e das categorias', () => {

    it('RF0056 - a data de fim não pode ser anterior à de início', async () => {
      const response = await history('start=2026-03-01&end=2026-02-01&categories=Ficção').expect(400);
      expect(response.body.message).toBe('A data de fim não pode ser anterior à data de início');
    });

    it('RN0072 - período de no máximo 24 meses', async () => {
      const response = await history('start=2024-01-01&end=2026-03-31&categories=Ficção').expect(400);
      expect(response.body.message).toBe('O período da análise pode ter no máximo 24 meses');
    });

    it('exige ao menos uma categoria e datas no formato AAAA-MM-DD', async () => {
      const response = await history('start=01/01/2026&end=2026-03-31&categories=').expect(400);
      expect(response.body.message).toEqual(expect.arrayContaining([
        'Informe a data de início no formato AAAA-MM-DD',
        'Selecione ao menos uma categoria',
      ]));
    });

    it('recusa categoria que não existe', async () => {
      const response = await history('start=2026-01-01&end=2026-03-31&categories=Poesia').expect(400);
      expect(response.body.message).toBe('Categoria não encontrada: Poesia');
    });

    it('lista as categorias do catálogo para escolha', async () => {
      const response = await http.get('/admin/analytics/categories').set('Authorization', `Bearer ${adminToken}`).expect(200);
      // categorias principais dos livros implantados (RNF0013)
      expect(response.body).toEqual(['Autoajuda', 'Biografia', 'Clássico', 'Fantasia', 'Ficção', 'Finanças', 'Infantil', 'Romance', 'Suspense', 'Terror']);
    });
  });

  describe('7) Acesso somente do perfil administrador', () => {

    it('administrador acessa', async () => {
      await history('start=2026-01-01&end=2026-03-31&categories=Ficção').expect(200);
    });

    it('cliente logado é negado (403)', async () => {
      const response = await history('start=2026-01-01&end=2026-03-31&categories=Ficção', customerToken).expect(403);
      expect(response.body.message).toBe('Acesso permitido somente ao administrador');
    });

    it('sem login é negado (401)', async () => {
      const response = await http.get('/admin/analytics/sales-history?start=2026-01-01&end=2026-03-31&categories=Ficção').expect(401);
      expect(response.body.message).toBe('Faça login como administrador para acessar');
    });

    it('login de administrador com senha errada é recusado', async () => {
      const response = await http.post('/admin/login').send({ username: 'admin', password: 'errada' }).expect(401);
      expect(response.body.message).toBe('Usuário ou senha de administrador incorretos');
    });
  });

  describe('8) Tempo de resposta (RNF0011)', () => {

    it('a consulta do histórico responde em até 1 segundo', async () => {
      const start = Date.now();
      await history('start=2025-04-01&end=2026-03-31&categories=Autoajuda,Clássico,Ficção,Finanças,Suspense').expect(200);
      expect(Date.now() - start).toBeLessThan(1000);
    });
  });
});
