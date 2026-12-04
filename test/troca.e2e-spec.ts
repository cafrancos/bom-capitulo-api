import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { createTestApp, shop, Http, CART, CART_TOTAL } from './helpers';

// Caso de uso: Trocar itens de uma compra — RF0041 a RF0044, RN0041 a RN0043, RN0046
describe('Troca (e2e)', () => {
  let app: INestApplication<App>;
  let http: Http;
  let loja: ReturnType<typeof shop>;

  let customerId: number;
  let otherCustomerId: number;
  let addressId: number;
  let cardId: number;

  async function deliveredOrder(): Promise<number> {
    const orderId = await loja.placeOrder(customerId, {
      ...CART, addressId, cardPayments: [{ creditCardId: cardId, amount: CART_TOTAL }],
    });
    await loja.deliver(orderId);
    return orderId;
  }

  function requestExchange(orderId: number, body: object, owner = customerId) {
    return http.post(`/customers/${owner}/orders/${orderId}/exchanges`).send(body);
  }

  beforeAll(async () => {
    ({ app, http } = await createTestApp());
    loja = shop(http);
    await loja.replenishStock();

    customerId = await loja.createCustomer('20000000001', 'troca@teste.com', 'Ana Troca');
    otherCustomerId = await loja.createCustomer('20000000002', 'troca-outro@teste.com');
    addressId = await loja.createAddress(customerId);
    cardId = await loja.createCard(customerId, '5555444433334242');
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Fluxo principal: EM TROCA → TROCA AUTORIZADA → TROCADO', () => {

    it('troca um item de uma compra entregue', async () => {
      const orderId = await deliveredOrder();

      // RF0041/RN0041 - cliente solicita a troca de 1 The Great Gatsby
      const requested = await requestExchange(orderId, { items: [{ bookId: 1, quantity: 1 }], reason: 'Capa danificada' })
        .expect(201);
      const exchangeId = requested.body.id;
      expect(requested.body).toMatchObject({
        status: 'IN_EXCHANGE', wholeOrder: false, value: 32.5, reason: 'Capa danificada', orderId,
        items: [{ bookId: 1, title: 'The Great Gatsby', unitPrice: 32.5, quantity: 1 }],
      });
      // Troca de um item: a compra continua ENTREGUE
      expect(await loja.orderStatus(customerId, orderId)).toBe('DELIVERED');

      // RF0043 - administrador visualiza as trocas EM TROCA
      const pending = await http.get('/admin/exchanges?status=IN_EXCHANGE').expect(200);
      expect(pending.body).toContainEqual(expect.objectContaining({
        id: exchangeId, customer: { id: customerId, name: 'Ana Troca', email: 'troca@teste.com' },
        order: expect.objectContaining({ id: orderId, total: CART_TOTAL, status: 'DELIVERED' }),
      }));

      // RF0042 - administrador autoriza
      const authorized = await http.patch(`/admin/exchanges/${exchangeId}/authorize`).expect(200);
      expect(authorized.body.status).toBe('EXCHANGE_AUTHORIZED');

      // RF0044/RN0042 - administrador confirma o recebimento e informa o retorno ao estoque
      const received = await http.patch(`/admin/exchanges/${exchangeId}/receive`).send({ returnToStock: true }).expect(200);
      expect(received.body).toMatchObject({ status: 'EXCHANGED', returnToStock: true });

      // O cliente acompanha a troca
      const mine = await http.get(`/customers/${customerId}/exchanges`).expect(200);
      expect(mine.body).toContainEqual(expect.objectContaining({ id: exchangeId, status: 'EXCHANGED' }));
    });

    it('RN0046 - ao autorizar, o cliente recebe uma notificação', async () => {
      const orderId = await deliveredOrder();
      const exchangeId = (await requestExchange(orderId, { items: [{ bookId: 2, quantity: 1 }] }).expect(201)).body.id;

      await http.patch(`/admin/exchanges/${exchangeId}/authorize`).expect(200);

      const notifications = await http.get(`/customers/${customerId}/notifications`).expect(200);
      expect(notifications.body[0]).toMatchObject({
        isRead: false,
        message: `Sua troca #${exchangeId} da compra #${orderId} foi autorizada. ` +
          'Envie os itens para que possamos gerar o seu cupom de troca.',
      });

      const read = await http.patch(`/customers/${customerId}/notifications/${notifications.body[0].id}/read`).expect(200);
      expect(read.body.isRead).toBe(true);
    });

    it('permite novas trocas apenas da quantidade restante de cada item', async () => {
      const orderId = await deliveredOrder();

      await requestExchange(orderId, { items: [{ bookId: 1, quantity: 1 }] }).expect(201);

      const tooMany = await requestExchange(orderId, { items: [{ bookId: 1, quantity: 2 }] }).expect(400);
      expect(tooMany.body.message).toBe('Quantidade para troca de "The Great Gatsby" maior que a disponível (1)');

      await requestExchange(orderId, { items: [{ bookId: 1, quantity: 1 }] }).expect(201);
    });
  });

  describe('Regras e validações', () => {

    it('RN0043 - compra que não foi entregue não pode ter troca', async () => {
      const orderId = await loja.placeOrder(customerId, {
        ...CART, addressId, cardPayments: [{ creditCardId: cardId, amount: CART_TOTAL }],
      });

      const response = await requestExchange(orderId, { items: [{ bookId: 1, quantity: 1 }] }).expect(400);
      expect(response.body.message).toBe('Não é possível solicitar troca: o status atual é EM PROCESSAMENTO e deveria ser ENTREGUE');
    });

    it('cliente não pode pedir troca de compra de outro cliente', async () => {
      const orderId = await deliveredOrder();

      await requestExchange(orderId, { items: [{ bookId: 1, quantity: 1 }] }, otherCustomerId).expect(404);
    });

    it('recusa livro que não faz parte da compra e quantidade inválida', async () => {
      const orderId = await deliveredOrder();

      const notInOrder = await requestExchange(orderId, { items: [{ bookId: 99, quantity: 1 }] }).expect(400);
      expect(notInOrder.body.message).toBe('O livro 99 não faz parte desta compra');

      const zero = await requestExchange(orderId, { items: [{ bookId: 1, quantity: 0 }] }).expect(400);
      expect(zero.body.message).toContainEqual(expect.stringContaining('Quantidade mínima para troca é 1'));
    });

    it('não confirma recebimento antes da autorização', async () => {
      const orderId = await deliveredOrder();
      const exchangeId = (await requestExchange(orderId, { items: [{ bookId: 1, quantity: 1 }] }).expect(201)).body.id;

      const response = await http.patch(`/admin/exchanges/${exchangeId}/receive`).send({ returnToStock: true }).expect(400);
      expect(response.body.message).toBe(
        'Não é possível confirmar o recebimento dos itens: o status atual é EM TROCA e deveria ser TROCA AUTORIZADA',
      );
    });

    it('RF0044 - o administrador precisa informar se os itens voltam ao estoque', async () => {
      const orderId = await deliveredOrder();
      const exchangeId = (await requestExchange(orderId, { items: [{ bookId: 1, quantity: 1 }] }).expect(201)).body.id;
      await http.patch(`/admin/exchanges/${exchangeId}/authorize`).expect(200);

      const response = await http.patch(`/admin/exchanges/${exchangeId}/receive`).send({}).expect(400);
      expect(response.body.message).toContain('Informe se os itens retornam ao estoque (returnToStock: true ou false)');
    });

    it('não autoriza a mesma troca duas vezes', async () => {
      const orderId = await deliveredOrder();
      const exchangeId = (await requestExchange(orderId, { items: [{ bookId: 1, quantity: 1 }] }).expect(201)).body.id;

      await http.patch(`/admin/exchanges/${exchangeId}/authorize`).expect(200);
      await http.patch(`/admin/exchanges/${exchangeId}/authorize`).expect(400);
    });

    it('troca inexistente → 404', async () => {
      await http.patch('/admin/exchanges/999999/authorize').expect(404);
    });
  });
});
