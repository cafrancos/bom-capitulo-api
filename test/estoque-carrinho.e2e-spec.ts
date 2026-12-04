import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { createTestApp, shop, Http } from './helpers';
import { PaymentValidationJob } from './../src/order/payment-validation.job';

// Carrinho com bloqueio temporário (RF0031, RF0032, RN0031, RN0032, RN0044, RN0045, RNF0042),
// estoque ligado à venda (RF0053, RF0054, RN0028), validação automática do pagamento (RN0037/RN0038)
// e requisitos transversais (RNF0011, RNF0012)
describe('Estoque e carrinho (e2e)', () => {
  let app: INestApplication<App>;
  let http: Http;
  let loja: ReturnType<typeof shop>;

  let customerId: number;
  let otherCustomerId: number;
  let addressId: number;
  let cardId: number;
  let declinedCardId: number;

  // Livros usados apenas nesta suíte, com o preço e o peso (kg) do catálogo
  const CABECA_DO_SANTO = { bookId: 4, title: 'A Cabeça do Santo', unitPrice: 28.6 };
  const NUNCA_MINTA = { bookId: 5, title: 'Nunca Minta', unitPrice: 33.8 };
  const A_EMPREGADA = { bookId: 6, title: 'A Empregada', unitPrice: 35.1 };
  const PSICOLOGIA_FINANCEIRA = { bookId: 7, title: 'A Psicologia Financeira', unitPrice: 36.8 };
  const WEIGHT_KG: Record<number, number> = { 4: 0.3, 5: 0.4, 6: 0.4, 7: 0.35 };

  // Valor da compra: livros + frete para SP calculado pela API (R$ 10,00 + R$ 4,00 por kg)
  const round = (value: number) => Math.round(value * 100) / 100;
  const orderTotal = (book: { bookId: number; unitPrice: number }, quantity: number) =>
    round(book.unitPrice * quantity + 10 + round(WEIGHT_KG[book.bookId] * quantity) * 4);

  const cart = (owner = customerId) => http.get(`/customers/${owner}/cart`).expect(200).then(r => r.body);
  const addToCart = (bookId: number, quantity: number, owner = customerId) =>
    http.post(`/customers/${owner}/cart/items`).send({ bookId, quantity });
  const setSettings = (settings: object) => http.patch('/admin/settings').send(settings).expect(200);
  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // Compra de 2 unidades de um livro
  function buyTwo(book: { bookId: number; title: string; unitPrice: number }, creditCardId = cardId) {
    return http.post(`/customers/${customerId}/orders`).send({
      items: [{ ...book, quantity: 2 }], addressId,
      cardPayments: [{ creditCardId, amount: orderTotal(book, 2) }],
    });
  }

  beforeAll(async () => {
    ({ app, http } = await createTestApp());
    loja = shop(http);

    customerId = await loja.createCustomer('50000000001', 'estoque@teste.com', 'Cliente Estoque');
    otherCustomerId = await loja.createCustomer('50000000002', 'estoque-outro@teste.com');
    addressId = await loja.createAddress(customerId);
    cardId = await loja.createCard(customerId, '5555444433334242');
    declinedCardId = await loja.createCard(customerId, '4111222233330000', 'Visa');
  });

  afterEach(async () => {
    await http.delete(`/customers/${customerId}/cart`).expect(200);
    await http.delete(`/customers/${otherCustomerId}/cart`).expect(200);
    await setSettings({ cartReservationSeconds: 1800, paymentValidationDelaySeconds: 10 });
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Carrinho (RF0031 / RF0032 / RN0031)', () => {

    it('adiciona, altera e exclui itens validando o estoque', async () => {
      await addToCart(CABECA_DO_SANTO.bookId, 2).expect(201);
      await addToCart(CABECA_DO_SANTO.bookId, 1).expect(201);
      expect((await cart()).items).toEqual([
        expect.objectContaining({ bookId: 4, title: 'A Cabeça do Santo', quantity: 3 }),
      ]);

      await http.patch(`/customers/${customerId}/cart/items/4`).send({ quantity: 5 }).expect(200);
      expect((await cart()).items[0].quantity).toBe(5);

      await http.delete(`/customers/${customerId}/cart/items/4`).expect(200);
      expect((await cart()).items).toEqual([]);
    });

    it('RN0031 - não permite quantidade acima do estoque disponível', async () => {
      const { available } = await loja.stockOf(PSICOLOGIA_FINANCEIRA.bookId);

      const tooMany = await addToCart(PSICOLOGIA_FINANCEIRA.bookId, available + 1).expect(400);
      expect(tooMany.body.message).toBe(`Estoque insuficiente: você ainda pode adicionar ${available} unidade(s).`);

      await addToCart(PSICOLOGIA_FINANCEIRA.bookId, available).expect(201);
      const full = await addToCart(PSICOLOGIA_FINANCEIRA.bookId, 1).expect(400);
      expect(full.body.message).toBe(`Você já tem no carrinho todas as ${available} unidades disponíveis.`);
    });
  });

  describe('Bloqueio dos itens no carrinho (RN0044 / RN0045 / RNF0042)', () => {

    it('RN0044 - o item no carrinho fica bloqueado para outros clientes', async () => {
      const before = await loja.stockOf(A_EMPREGADA.bookId);

      await addToCart(A_EMPREGADA.bookId, before.available).expect(201);

      const forOther = (await http.get(`/stock?customerId=${otherCustomerId}`).expect(200)).body
        .find((position: { bookId: number }) => position.bookId === A_EMPREGADA.bookId);
      expect(forOther.available).toBe(0);
      const blocked = await addToCart(A_EMPREGADA.bookId, 1, otherCustomerId).expect(400);
      expect(blocked.body.message).toBe('"A Empregada" está indisponível no estoque.');

      // Para o próprio cliente, o que ele reservou continua disponível
      const forOwner = (await http.get(`/stock?customerId=${customerId}`).expect(200)).body
        .find((position: { bookId: number }) => position.bookId === A_EMPREGADA.bookId);
      expect(forOwner.available).toBe(before.available);
    });

    it('RN0044 - o prazo do bloqueio é renovado para todo o carrinho a cada item incluído', async () => {
      await addToCart(CABECA_DO_SANTO.bookId, 1).expect(201);
      const first = new Date((await cart()).expiresAt).getTime();
      await wait(1100);

      const after = (await addToCart(NUNCA_MINTA.bookId, 1).expect(201)).body;

      expect(new Date(after.expiresAt).getTime()).toBeGreaterThan(first);
      expect(after.items).toHaveLength(2);
      expect(after.reservationSeconds).toBe(1800);
      expect(after.warningSeconds).toBe(300);
    });

    it('RN0045/RNF0042 - ao expirar, os itens saem do carrinho, são desbloqueados e podem ser readicionados', async () => {
      await setSettings({ cartReservationSeconds: 2 });
      await addToCart(A_EMPREGADA.bookId, 2).expect(201);
      await addToCart(CABECA_DO_SANTO.bookId, 1).expect(201);
      const reservedBefore = (await loja.stockOf(A_EMPREGADA.bookId)).reserved;
      expect(reservedBefore).toBe(2);

      await wait(2500);

      const expired = await cart();
      expect(expired.items).toEqual([]);
      expect(expired.removedItems).toEqual([
        expect.objectContaining({ bookId: 6, title: 'A Empregada', quantity: 2 }),
        expect.objectContaining({ bookId: 4, title: 'A Cabeça do Santo', quantity: 1 }),
      ]);
      expect((await loja.stockOf(A_EMPREGADA.bookId)).reserved).toBe(0);

      // Readicionar o item: volta ao carrinho e sai da lista de removidos
      await setSettings({ cartReservationSeconds: 1800 });
      const restored = (await addToCart(A_EMPREGADA.bookId, 2).expect(201)).body;
      expect(restored.items).toEqual([expect.objectContaining({ bookId: 6, quantity: 2 })]);
      expect(restored.removedItems).toEqual([expect.objectContaining({ bookId: 4 })]);
    });

    it('RN0032 - estoque alterado: ajusta a quantidade ou retira o item do carrinho, com aviso', async () => {
      const { quantity } = await loja.stockOf(NUNCA_MINTA.bookId);
      await addToCart(NUNCA_MINTA.bookId, 3).expect(201);

      await http.patch(`/admin/stock/${NUNCA_MINTA.bookId}`).send({ quantity: 1 }).expect(200);
      const adjusted = await cart();
      expect(adjusted.items).toEqual([expect.objectContaining({ bookId: 5, quantity: 1 })]);
      expect(adjusted.alerts).toEqual(['A quantidade de "Nunca Minta" foi ajustada para 1, conforme o estoque disponível']);

      await http.patch(`/admin/stock/${NUNCA_MINTA.bookId}`).send({ quantity: 0 }).expect(200);
      const removed = await cart();
      expect(removed.items).toEqual([]);
      expect(removed.alerts).toEqual(['"Nunca Minta" ficou indisponível e foi retirado do carrinho']);

      await http.patch(`/admin/stock/${NUNCA_MINTA.bookId}`).send({ quantity }).expect(200);
    });
  });

  describe('Estoque ligado à venda (RF0053 / RN0028 / RF0054)', () => {

    it('compra EM PROCESSAMENTO bloqueia os itens e os retira do carrinho; aprovada dá baixa no estoque', async () => {
      const before = await loja.stockOf(CABECA_DO_SANTO.bookId);
      await addToCart(CABECA_DO_SANTO.bookId, 2).expect(201);

      const order = (await buyTwo(CABECA_DO_SANTO).expect(201)).body;
      expect((await cart()).items).toEqual([]);
      const processing = await loja.stockOf(CABECA_DO_SANTO.bookId);
      expect(processing).toMatchObject({ quantity: before.quantity, blocked: 2, available: before.available - 2 });

      await http.post(`/admin/orders/${order.id}/payment-validation`).expect(201);

      const approved = await loja.stockOf(CABECA_DO_SANTO.bookId);
      expect(approved).toMatchObject({ quantity: before.quantity - 2, blocked: 0, available: before.available - 2 });
    });

    it('RN0028 - compra REPROVADA desbloqueia os itens e não dá baixa no estoque', async () => {
      const before = await loja.stockOf(CABECA_DO_SANTO.bookId);

      const order = (await buyTwo(CABECA_DO_SANTO, declinedCardId).expect(201)).body;
      expect((await loja.stockOf(CABECA_DO_SANTO.bookId)).blocked).toBe(2);

      const validated = await http.post(`/admin/orders/${order.id}/payment-validation`).expect(201);
      expect(validated.body.status).toBe('REJECTED');

      expect(await loja.stockOf(CABECA_DO_SANTO.bookId)).toMatchObject({
        quantity: before.quantity, blocked: 0, available: before.available,
      });
    });

    it('RN0032 - recusa a finalização quando o estoque não é suficiente', async () => {
      const { available } = await loja.stockOf(PSICOLOGIA_FINANCEIRA.bookId);

      const response = await http.post(`/customers/${customerId}/orders`).send({
        items: [{ ...PSICOLOGIA_FINANCEIRA, quantity: available + 1 }], addressId,
        cardPayments: [{ creditCardId: cardId, amount: orderTotal(PSICOLOGIA_FINANCEIRA, available + 1) }],
      }).expect(400);

      expect(response.body.message).toBe(
        `Estoque insuficiente para "A Psicologia Financeira": disponível ${available} unidade(s)`,
      );
    });

    it('RF0054 - reentrada no estoque dos itens trocados, quando o administrador indicar', async () => {
      await loja.replenishStock([NUNCA_MINTA.bookId], 10);
      const order = (await buyTwo(NUNCA_MINTA).expect(201)).body;
      await loja.deliver(order.id);
      const delivered = await loja.stockOf(NUNCA_MINTA.bookId);

      const exchangeId = (await http.post(`/customers/${customerId}/orders/${order.id}/exchanges`)
        .send({ items: [{ bookId: NUNCA_MINTA.bookId, quantity: 1 }] }).expect(201)).body.id;
      await http.patch(`/admin/exchanges/${exchangeId}/authorize`).expect(200);
      await http.patch(`/admin/exchanges/${exchangeId}/receive`).send({ returnToStock: true }).expect(200);

      expect((await loja.stockOf(NUNCA_MINTA.bookId)).quantity).toBe(delivered.quantity + 1);
    });
  });

  describe('Validação automática do pagamento pelo sistema (RN0037 / RN0038)', () => {

    it('o sistema aprova as compras EM PROCESSAMENTO após o atraso parametrizado', async () => {
      const order = (await buyTwo(CABECA_DO_SANTO).expect(201)).body;
      expect(order.status).toBe('PROCESSING');

      // Antes do prazo, a compra continua EM PROCESSAMENTO
      const job = app.get(PaymentValidationJob);
      await job.run();
      expect((await http.get(`/admin/orders/${order.id}`).expect(200)).body.status).toBe('PROCESSING');

      await setSettings({ paymentValidationDelaySeconds: 0 });
      await job.run();
      expect((await http.get(`/admin/orders/${order.id}`).expect(200)).body.status).toBe('APPROVED');
    });
  });

  describe('Log de transação (RNF0012)', () => {

    it('registra data/hora, usuário responsável e dados alterados nas escritas da venda', async () => {
      const order = (await buyTwo(CABECA_DO_SANTO).expect(201)).body;
      await http.post(`/admin/orders/${order.id}/payment-validation`).expect(201);
      await http.patch(`/admin/orders/${order.id}/dispatch`).expect(200);

      const logs = (await http.get(`/admin/transaction-logs?entity=orders&entityId=${order.id}`).expect(200)).body;

      expect(logs.map((log: { user: string; operation: string }) => [log.user, log.operation])).toEqual([
        ['administrador', 'UPDATE'],
        ['sistema', 'UPDATE'],
        [`cliente #${customerId}`, 'INSERT'],
      ]);
      const created = logs[2];
      expect(new Date(created.createdAt).getTime()).not.toBeNaN();
      expect(created.action).toBe(`POST /customers/${customerId}/orders`);
      expect(created.data.request.items).toEqual([{ ...CABECA_DO_SANTO, quantity: 2 }]);
      expect(created.data.result).toMatchObject({ id: order.id, status: 'PROCESSING' });
      expect(logs[1].data.result).toMatchObject({ status: 'APPROVED' });
    });

    it('não grava senhas nem dados do cartão', async () => {
      const logs = (await http.get('/admin/transaction-logs?entity=customers').expect(200)).body;
      const signup = logs.find((log: { entityId: string }) => log.entityId === String(customerId));

      expect(signup.user).toBe(`cliente #${customerId} (cadastro)`);
      expect(signup.data.request).toMatchObject({ password: '***', confirmPassword: '***' });
      expect(signup.data.result.passwordHash).toBe('***');

      const cards = (await http.get('/admin/transaction-logs?entity=credit-cards').expect(200)).body;
      expect(cards[0].data.request).toMatchObject({ cardNumber: '***', cvv: '***' });
    });
  });

  describe('Tempo de resposta das consultas (RNF0011)', () => {

    it.each([
      ['carrinho', () => `/customers/${customerId}/cart`],
      ['pedidos do cliente', () => `/customers/${customerId}/orders`],
      ['cupons do cliente', () => `/customers/${customerId}/coupons`],
      ['estoque', () => '/stock'],
      ['pedidos (administrador)', () => '/admin/orders'],
      ['trocas (administrador)', () => '/admin/exchanges'],
    ])('consulta de %s responde em até 1 segundo', async (_name, url) => {
      const start = Date.now();
      await http.get(url()).expect(200);
      expect(Date.now() - start).toBeLessThan(1000);
    });
  });
});
