import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { createTestApp, shop, Http, CART, CART_TOTAL, CART_ITEMS_VALUE } from './helpers';

// Caso de uso: Geração de cupons de troca — RN0036 (troco de cupons) e RF0045 (itens trocados),
// além do uso e da devolução dos cupons gerados
describe('Geração de cupons (e2e)', () => {
  let app: INestApplication<App>;
  let http: Http;
  let loja: ReturnType<typeof shop>;

  let customerId: number;
  let addressId: number;
  let cardId: number;
  let declinedCardId: number;

  async function codes(): Promise<string[]> {
    return (await loja.availableCoupons(customerId)).map(coupon => coupon.code);
  }

  async function deliveredOrder(): Promise<number> {
    const orderId = await loja.placeOrder(customerId, {
      ...CART, addressId, cardPayments: [{ creditCardId: cardId, amount: CART_TOTAL }],
    });
    await loja.deliver(orderId);
    return orderId;
  }

  beforeAll(async () => {
    ({ app, http } = await createTestApp());
    loja = shop(http);
    await loja.replenishStock();

    customerId = await loja.createCustomer('40000000001', 'cupons@teste.com');
    addressId = await loja.createAddress(customerId);
    cardId = await loja.createCard(customerId, '5555444433334242');
    declinedCardId = await loja.createCard(customerId, '4111222233330000', 'Visa');
  });

  afterAll(async () => {
    await app.close();
  });

  describe('RN0036 - cupom de troca com a diferença quando os cupons superam a compra', () => {

    it('gera cupom com o troco e consome o cupom usado', async () => {
      await loja.createExchangeCoupon(customerId, 'CUPOM-TROCA-150', 150);

      const response = await loja.checkout(customerId, {
        ...CART, addressId, couponCodes: ['CUPOM-TROCA-150'], cardPayments: [],
      }).expect(201);

      expect(response.body.generatedCoupon).toEqual({ code: expect.stringMatching(/^TROCA-[0-9A-F]{8}$/), value: 45.2 });
      expect(response.body.payments).toEqual([
        { method: 'COUPON', amount: CART_TOTAL, couponCode: 'CUPOM-TROCA-150', couponType: 'EXCHANGE' },
      ]);
      const available = await codes();
      expect(available).toContain(response.body.generatedCoupon.code);
      expect(available).not.toContain('CUPOM-TROCA-150');
    });

    it('com vários cupons necessários, gera o troco da diferença', async () => {
      await loja.createExchangeCoupon(customerId, 'CUPOM-TROCA-100', 100);
      await loja.createExchangeCoupon(customerId, 'CUPOM-TROCA-35', 35);

      const response = await loja.checkout(customerId, {
        ...CART, addressId, couponCodes: ['CUPOM-TROCA-100', 'CUPOM-TROCA-35'], cardPayments: [],
      }).expect(201);

      expect(response.body.generatedCoupon.value).toBe(30.2);
    });

    it('não permite cupom desnecessário (os demais já cobrem a compra)', async () => {
      await loja.createExchangeCoupon(customerId, 'CUPOM-TROCA-130', 130);
      await loja.createExchangeCoupon(customerId, 'CUPOM-TROCA-20', 20);

      const response = await loja.checkout(customerId, {
        ...CART, addressId, couponCodes: ['CUPOM-TROCA-130', 'CUPOM-TROCA-20'], cardPayments: [],
      }).expect(400);

      expect(response.body.message).toBe('Há cupons desnecessários: os demais já cobrem o valor da compra');
      // Compra recusada não consome os cupons
      expect(await codes()).toEqual(expect.arrayContaining(['CUPOM-TROCA-130', 'CUPOM-TROCA-20']));
    });

    it('o cupom promocional não vira troco: só a sobra do cupom de troca é devolvida', async () => {
      // O Pequeno Príncipe R$ 19,50 + frete SP R$ 11,00 = R$ 30,50: PROMO30 paga R$ 30,00 e a troca de R$ 10,00 paga R$ 0,50
      await loja.createExchangeCoupon(customerId, 'CUPOM-TROCA-10', 10);

      const response = await loja.checkout(customerId, {
        items: [{ bookId: 11, quantity: 1 }], addressId, couponCodes: ['PROMO30', 'CUPOM-TROCA-10'], cardPayments: [],
      }).expect(201);

      expect(response.body.generatedCoupon.value).toBe(9.5);
    });
  });

  describe('RF0045 - cupom de troca gerado no recebimento dos itens trocados', () => {

    it('gera cupom com o valor pago pelos itens e avisa o cliente', async () => {
      const orderId = await deliveredOrder();
      const exchangeId = (await http.post(`/customers/${customerId}/orders/${orderId}/exchanges`)
        .send({ items: [{ bookId: 1, quantity: 2 }] }).expect(201)).body.id;
      await http.patch(`/admin/exchanges/${exchangeId}/authorize`).expect(200);

      const received = await http.patch(`/admin/exchanges/${exchangeId}/receive`).send({ returnToStock: true }).expect(200);

      const coupon = received.body.generatedCoupon;
      expect(coupon).toEqual({ code: expect.stringMatching(/^TROCA-[0-9A-F]{8}$/), value: 65 });
      expect(received.body.generatedCouponCode).toBe(coupon.code);
      expect(await loja.availableCoupons(customerId)).toContainEqual(expect.objectContaining({ code: coupon.code, value: 65 }));

      const notifications = await http.get(`/customers/${customerId}/notifications`).expect(200);
      expect(notifications.body[0].message).toBe(
        `Recebemos os itens da troca #${exchangeId}. ` +
        `O cupom de troca ${coupon.code} de R$ 65,00 já está disponível para suas próximas compras.`,
      );
    });

    it('devolução gera cupom com o valor dos itens, sem o frete', async () => {
      const orderId = await deliveredOrder();
      const exchangeId = (await http.post(`/customers/${customerId}/orders/${orderId}/exchanges`).send({}).expect(201)).body.id;
      await http.patch(`/admin/exchanges/${exchangeId}/authorize`).expect(200);

      const received = await http.patch(`/admin/exchanges/${exchangeId}/receive`).send({ returnToStock: false }).expect(200);

      expect(received.body.generatedCoupon.value).toBe(CART_ITEMS_VALUE);
    });
  });

  describe('Uso dos cupons gerados', () => {

    it('o cupom gerado paga uma nova compra e só pode ser usado uma vez', async () => {
      const orderId = await deliveredOrder();
      const exchangeId = (await http.post(`/customers/${customerId}/orders/${orderId}/exchanges`)
        .send({ items: [{ bookId: 2, quantity: 1 }] }).expect(201)).body.id;
      await http.patch(`/admin/exchanges/${exchangeId}/authorize`).expect(200);
      const code = (await http.patch(`/admin/exchanges/${exchangeId}/receive`).send({ returnToStock: true }).expect(200))
        .body.generatedCoupon.code;

      const purchase = { ...CART, addressId, couponCodes: [code], cardPayments: [{ creditCardId: cardId, amount: 81.4 }] };
      const response = await loja.checkout(customerId, purchase).expect(201);
      expect(response.body.payments[0]).toEqual({ method: 'COUPON', amount: 23.4, couponCode: code, couponType: 'EXCHANGE' });

      const reuse = await loja.checkout(customerId, purchase).expect(400);
      expect(reuse.body.message).toBe(`Cupom ${code} já foi utilizado`);
    });

    it('compra reprovada devolve ao cliente o cupom de troca usado', async () => {
      await loja.createExchangeCoupon(customerId, 'CUPOM-REPROVADA-20', 20);

      const orderId = await loja.placeOrder(customerId, {
        ...CART, addressId, couponCodes: ['CUPOM-REPROVADA-20'],
        cardPayments: [{ creditCardId: declinedCardId, amount: 84.8 }],
      });
      expect(await codes()).not.toContain('CUPOM-REPROVADA-20');

      // Operadora (simulada) recusa o cartão final 0000
      const validated = await http.post(`/admin/orders/${orderId}/payment-validation`).expect(201);

      expect(validated.body.status).toBe('REJECTED');
      expect(await codes()).toContain('CUPOM-REPROVADA-20');
    });

    it('compra aprovada mantém o troco gerado disponível', async () => {
      await loja.createExchangeCoupon(customerId, 'CUPOM-APROVADA-130', 130);

      const order = await loja.checkout(customerId, {
        ...CART, addressId, couponCodes: ['CUPOM-APROVADA-130'], cardPayments: [],
      }).expect(201);

      const validated = await http.post(`/admin/orders/${order.body.id}/payment-validation`).expect(201);

      expect(validated.body.status).toBe('APPROVED');
      expect(await codes()).toContain(order.body.generatedCoupon.code);
    });
  });
});
