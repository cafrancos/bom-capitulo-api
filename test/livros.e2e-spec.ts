import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { createTestApp, shop, Http } from './helpers';
import { BOOK_SEED } from '../src/book/book-catalog';

// Livros do script de implantação; os criados nos testes vêm depois deles
const SEEDED = BOOK_SEED.length;

// Cadastro de livros: RF0011 a RF0016, RN0011 a RN0017, RNF0013, RNF0021 e entrada em estoque com custo (RF0051/RF0052/RN0050/RN0051)
describe('Cadastro de livros (e2e)', () => {
  let app: INestApplication<App>;
  let http: Http;
  let dataSource: DataSource;
  let token: string;
  let domains: {
    pricingGroups: { id: number; name: string }[];
    suppliers: { id: number; name: string }[];
    inactivationCategories: { id: number; name: string }[];
    activationCategories: { id: number; name: string }[];
  };

  const admin = {
    get: (url: string) => http.get(url).set('Authorization', `Bearer ${token}`),
    post: (url: string, body: object = {}) => http.post(url).set('Authorization', `Bearer ${token}`).send(body),
    put: (url: string, body: object) => http.put(url).set('Authorization', `Bearer ${token}`).send(body),
    patch: (url: string, body: object) => http.patch(url).set('Authorization', `Bearer ${token}`).send(body),
  };

  const newBook = (overrides: object = {}) => ({
    title: 'O Hobbit', author: 'J. R. R. Tolkien', categories: ['Fantasia', 'Clássico'], year: 1937,
    publisher: 'HarperCollins Brasil', edition: '1ª', isbn: '9788595084742', pageCount: 336,
    synopsis: 'Bilbo Bolseiro parte numa aventura com treze anões para recuperar um tesouro guardado por um dragão.',
    dimensions: { height: 23, width: 16, weight: 0.5, depth: 2 },
    pricingGroupId: domains.pricingGroups.find(group => group.name === 'Padrão')!.id,
    barcode: '9788595084742',
    ...overrides,
  });

  beforeAll(async () => {
    ({ app, http } = await createTestApp());
    dataSource = app.get(DataSource);
    token = (await http.post('/admin/login').send({ username: 'admin', password: 'Admin@123' }).expect(200)).body.token;
    domains = (await admin.get('/admin/books/domains').expect(200)).body;
  });

  // Remove os livros criados aqui: as outras suítes usam o mesmo banco e contam com o catálogo inicial
  afterAll(async () => {
    const created = `SELECT id FROM books WHERE id > ${SEEDED}`;
    await dataSource.query(`DELETE FROM book_status_changes WHERE "bookId" IN (${created})`);
    await dataSource.query(`DELETE FROM stock_entries WHERE "bookId" IN (${created})`);
    await dataSource.query(`DELETE FROM cart_items WHERE "bookId" IN (${created})`);
    await dataSource.query(`DELETE FROM stock WHERE "bookId" IN (${created})`);
    await dataSource.query(`DELETE FROM book_categories WHERE "booksId" IN (${created})`);
    await dataSource.query(`DELETE FROM books WHERE id > ${SEEDED}`);
    await app.close();
  });

  it('RNF0013 - a implantação cria os domínios e os livros do catálogo com o valor de venda calculado', async () => {
    expect(domains.pricingGroups.map(group => group.name)).toEqual(['Padrão', 'Promocional']);
    expect(domains.inactivationCategories.map(category => category.name)).toContain('FORA DE MERCADO');
    const catalog = (await http.get('/books').expect(200)).body;
    expect(catalog).toHaveLength(SEEDED);
    expect(SEEDED).toBeGreaterThanOrEqual(100);
    // Verity: custo R$ 28,00 + 30% do grupo Padrão
    expect(catalog.find((book: { id: number }) => book.id === 3)).toMatchObject({
      title: 'Verity', author: 'Colleen Hoover', category: 'Suspense', publisher: 'Editora Novo Conceito', price: 36.4,
    });
  });

  it('cadastro e consultas são somente do administrador', async () => {
    await http.get('/admin/books').expect(401);
    await http.post('/admin/books').send(newBook()).expect(401);
  });

  it('RN0011 - recusa o cadastro sem os dados obrigatórios', async () => {
    const response = await admin.post('/admin/books', { title: 'Sem dados' }).expect(400);
    const messages = response.body.message.join(' ');
    for (const text of ['Informe o autor', 'Informe ao menos uma categoria', 'Informe a editora', 'ISBN', 'Código de barras', 'grupo de precificação']) {
      expect(messages).toContain(text);
    }
  });

  describe('ciclo de vida de um livro cadastrado', () => {
    let id: number;

    it('RF0011/RNF0021/RN0012 - cadastra o livro com código único e mais de uma categoria', async () => {
      const book = (await admin.post('/admin/books', newBook()).expect(201)).body;
      id = book.id;
      expect(id).toBe(SEEDED + 1);
      expect(book).toMatchObject({ categories: ['Fantasia', 'Clássico'], active: true, price: null, stockQuantity: 0 });
      // sem entrada em estoque não há valor de venda: ainda não aparece no catálogo
      await http.get(`/books/${id}`).expect(404);
    });

    it('RF0011 - cadastro único: não aceita ISBN ou código de barras repetido', async () => {
      await admin.post('/admin/books', newBook({ barcode: '1234567890123' })).expect(409);
      await admin.post('/admin/books', newBook({ isbn: '9780000000001' })).expect(409);
    });

    it('RF0051/RF0052/RN0050/RN0051 - a entrada em estoque exige custo, fornecedor e data e forma o valor de venda', async () => {
      await admin.post(`/admin/stock/${id}/entries`, { quantity: 5 }).expect(400);
      await admin.post(`/admin/stock/${id}/entries`, { quantity: 0, costValue: 30, supplierId: domains.suppliers[0].id, entryDate: '2026-11-01' }).expect(400);

      await admin.post(`/admin/stock/${id}/entries`, { quantity: 5, costValue: 30, supplierId: domains.suppliers[0].id, entryDate: '2026-11-01' }).expect(201);
      await admin.post(`/admin/stock/${id}/entries`, { quantity: 3, costValue: 40, supplierId: domains.suppliers[1].id, entryDate: '2026-11-10' }).expect(201);

      // RN0051 - todos os itens com o mesmo valor, pelo maior custo: R$ 40,00 + 30% = R$ 52,00
      const book = (await admin.get(`/admin/books/${id}`).expect(200)).body;
      expect(book).toMatchObject({ price: 52, calculatedPrice: 52, maxCost: 40, stockQuantity: 8 });
      expect((await http.get(`/books/${id}`).expect(200)).body).toMatchObject({ title: 'O Hobbit', price: 52, category: 'Fantasia' });
    });

    it('RF0014 - altera os dados cadastrais', async () => {
      const book = (await admin.put(`/admin/books/${id}`, { edition: '2ª', pageCount: 340 }).expect(200)).body;
      expect(book).toMatchObject({ edition: '2ª', pageCount: 340, title: 'O Hobbit' });
    });

    it('RN0014 - valor abaixo da margem do grupo só com autorização do gerente de vendas', async () => {
      await admin.put(`/admin/books/${id}`, { price: 60 }).expect(200);
      const denied = await admin.put(`/admin/books/${id}`, { price: 45 }).expect(403);
      expect(denied.body.message).toContain('autorização de um gerente de vendas');
      await admin.put(`/admin/books/${id}`, { price: 45, managerName: 'Marina', managerCode: 'errado' }).expect(403);

      const book = (await admin.put(`/admin/books/${id}`, { price: 45, managerName: 'Marina', managerCode: 'GERENTE-2026' }).expect(200)).body;
      expect(book).toMatchObject({ price: 45, manualPrice: 45, priceAuthorizedBy: 'Marina', calculatedPrice: 52 });

      const reset = (await admin.put(`/admin/books/${id}`, { useCalculatedPrice: true }).expect(200)).body;
      expect(reset).toMatchObject({ price: 52, manualPrice: null });
    });

    it('RF0015 - consulta por qualquer campo, isolado ou combinado', async () => {
      const byAuthor = (await admin.get('/admin/books?author=tolkien').expect(200)).body;
      expect(byAuthor.map((book: { title: string }) => book.title)).toEqual(['O Hobbit', 'A Sociedade do Anel', 'O Hobbit']);
      // combinando autor e ISBN, só o livro cadastrado no teste
      expect((await admin.get('/admin/books?author=tolkien&isbn=9788595084742').expect(200)).body.map((book: { id: number }) => book.id)).toEqual([id]);
      const combined = (await admin.get('/admin/books?category=Suspense&author=McFadden&year=2021').expect(200)).body;
      expect(combined.map((book: { title: string }) => book.title)).toEqual(['A Empregada']);
      expect((await admin.get('/admin/books?isbn=9788595084742&publisher=harpercollins').expect(200)).body).toHaveLength(1);
      expect((await admin.get('/admin/books?title=hobbit&category=Suspense').expect(200)).body).toHaveLength(0);
    });

    it('RF0012/RN0015 - inativação manual exige categoria e justificativa', async () => {
      const discontinued = domains.inactivationCategories.find(category => category.name === 'Produto descontinuado')!;
      await admin.patch(`/admin/books/${id}/inactivate`, { categoryId: discontinued.id }).expect(400);
      // RN0016 - FORA DE MERCADO é só da inativação automática
      const outOfMarket = domains.inactivationCategories.find(category => category.name === 'FORA DE MERCADO')!;
      await admin.patch(`/admin/books/${id}/inactivate`, { categoryId: outOfMarket.id, justification: 'Saiu de linha' }).expect(400);

      const book = (await admin.patch(`/admin/books/${id}/inactivate`, { categoryId: discontinued.id, justification: 'A editora encerrou esta edição' }).expect(200)).body;
      expect(book.active).toBe(false);
      // livro inativo sai do catálogo e não vai para o carrinho
      await http.get(`/books/${id}`).expect(404);
      const customerId = await shop(http).createCustomer('70000000099', 'livros@teste.com');
      const cart = await http.post(`/customers/${customerId}/cart/items`).send({ bookId: id, quantity: 1 }).expect(400);
      expect(cart.body.message).toContain('não está disponível para venda');
    });

    it('RF0016/RN0017 - ativação com categoria e justificativa, e o histórico registra as duas mudanças', async () => {
      const restock = domains.activationCategories.find(category => category.name === 'Retorno ao mercado')!;
      await admin.patch(`/admin/books/${id}/activate`, { categoryId: restock.id }).expect(400);
      const book = (await admin.patch(`/admin/books/${id}/activate`, { categoryId: restock.id, justification: 'Nova tiragem disponível' }).expect(200)).body;
      expect(book.active).toBe(true);

      const history = (await admin.get(`/admin/books/${id}/history`).expect(200)).body;
      expect(history.map((change: { action: string }) => change.action)).toEqual(['ACTIVATED', 'INACTIVATED']);
      expect(history[1]).toMatchObject({ justification: 'A editora encerrou esta edição', automatic: false, category: { name: 'Produto descontinuado' } });
    });
  });

  it('RF0013/RN0016 - inativa automaticamente livro sem estoque e sem vendas, como FORA DE MERCADO', async () => {
    const book = (await admin.post('/admin/books', newBook({ title: 'Livro Parado', isbn: '9780000000002', barcode: '9780000000002' })).expect(201)).body;
    // O Hobbit tem estoque e não é inativado; o livro sem estoque e sem vendas é
    const result = (await admin.post('/admin/books/auto-inactivation').expect(201)).body;
    expect(result.inactivated.map((item: { id: number }) => item.id)).toEqual([book.id]);

    const history = (await admin.get(`/admin/books/${book.id}/history`).expect(200)).body;
    expect(history[0]).toMatchObject({ action: 'INACTIVATED', automatic: true, category: { name: 'FORA DE MERCADO' } });
    expect(history[0].justification).toContain('Inativação automática');
  });

  it('RNF0012 - as operações de escrita no cadastro ficam no log de transações', async () => {
    const logs: { entity: string; operation: string; user: string }[] = await dataSource.query(
      `SELECT entity, operation, "user" FROM transaction_logs WHERE entity = 'books' ORDER BY id`,
    );
    expect(logs.map(log => log.operation)).toEqual(expect.arrayContaining(['INSERT', 'UPDATE']));
    expect(logs.every(log => log.user === 'administrador')).toBe(true);
  });
});
