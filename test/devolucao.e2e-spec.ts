import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { createTestApp, shop, Http, CART, CART_TOTAL, CART_ITEMS_VALUE } from './helpers';

// Caso de uso: Devolver a compra inteira — troca de toda a compra (RN0041, RN0042, RN0043)
describe('Devolução (e2e)', () => {
  let app: INestApplication<App>;
  let http: Http;
  let loja: ReturnType<typeof shop>;

  let customerId: number;
  let addressId: number;
  let cardId: number;

  async function deliveredOrder(): Promise<number> {
    const orderId = await loja.placeOrder(customerId, {
      ...CART, addressId, cardPayments: [{ creditCardId: cardId, amount: CART_TOTAL }],
    });
    await loja.deliver(orderId);
    return orderId;
  }

  function requestReturn(orderId: number, body: object = { reason: 'Desisti da compra' }) {
    return http.post(`/customers/${customerId}/orders/${orderId}/exchanges`).send(body);
  }

  beforeAll(async () => {
    ({ app, http } = await createTestApp());
    loja = shop(http);
    await loja.replenishStock();

    customerId = await loja.createCustomer('30000000001', 'devolucao@teste.com');
    addressId = await loja.createAddress(customerId);
    cardId = await loja.createCard(customerId, '5555444433334242');
  });

  afterAll(async () => {
    await app.close();
  });

  it('a compra acompanha os status da devolução: EM TROCA → TROCA AUTORIZADA → TROCADO', async () => {
    const orderId = await deliveredOrder();

    // RN0041 - troca de toda a compra: a compra fica EM TROCA
    const requested = await requestReturn(orderId).expect(201);
    expect(requested.body).toMatchObject({
      status: 'IN_EXCHANGE', wholeOrder: true, value: CART_ITEMS_VALUE, reason: 'Desisti da compra',
      items: CART.items,
    });
    expect(await loja.orderStatus(customerId, orderId)).toBe('IN_EXCHANGE');

    // RF0043 - aparece para o administrador
    const pending = await http.get('/admin/exchanges?status=IN_EXCHANGE').expect(200);
    expect(pending.body.map((exchange: { id: number }) => exchange.id)).toContain(requested.body.id);

    await http.patch(`/admin/exchanges/${requested.body.id}/authorize`).expect(200);
    expect(await loja.orderStatus(customerId, orderId)).toBe('EXCHANGE_AUTHORIZED');

    // RN0042 - recebimento: a compra fica TROCADO
    await http.patch(`/admin/exchanges/${requested.body.id}/receive`).send({ returnToStock: false }).expect(200);
    expect(await loja.orderStatus(customerId, orderId)).toBe('EXCHANGED');
  });

  it('selecionar todos os itens da compra também é devolução', async () => {
    const orderId = await deliveredOrder();

    const requested = await requestReturn(orderId, {
      items: [{ bookId: 1, quantity: 2 }, { bookId: 2, quantity: 1 }],
    }).expect(201);

    expect(requested.body.wholeOrder).toBe(true);
    expect(await loja.orderStatus(customerId, orderId)).toBe('IN_EXCHANGE');
  });

  it('RN0043 - compra devolvida (EM TROCA) não recebe nova solicitação', async () => {
    const orderId = await deliveredOrder();
    await requestReturn(orderId).expect(201);

    const response = await requestReturn(orderId, { items: [{ bookId: 2, quantity: 1 }] }).expect(400);
    expect(response.body.message).toBe('Não é possível solicitar troca: o status atual é EM TROCA e deveria ser ENTREGUE');
  });

  it('não permite devolver a compra inteira quando já há itens em troca', async () => {
    const orderId = await deliveredOrder();
    await requestReturn(orderId, { items: [{ bookId: 1, quantity: 1 }] }).expect(201);

    const response = await requestReturn(orderId).expect(400);
    expect(response.body.message).toBe('Esta compra já tem itens em troca; selecione os itens restantes que deseja trocar');
  });

  it('RN0043 - compra que não foi entregue não pode ser devolvida', async () => {
    const orderId = await loja.placeOrder(customerId, {
      ...CART, addressId, cardPayments: [{ creditCardId: cardId, amount: CART_TOTAL }],
    });
    await http.post(`/admin/orders/${orderId}/payment-validation`).expect(201);
    await http.patch(`/admin/orders/${orderId}/dispatch`).expect(200);

    const response = await requestReturn(orderId).expect(400);
    expect(response.body.message).toBe('Não é possível solicitar troca: o status atual é EM TRANSPORTE e deveria ser ENTREGUE');
  });
});
