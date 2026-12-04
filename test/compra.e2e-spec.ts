import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { createTestApp, shop, Http, CART, CART_ITEMS_VALUE, CART_FREIGHT, CART_TOTAL, NEW_ADDRESS, GATSBY } from './helpers';

// Caso de uso: Realizar compra — RF0033 a RF0040, RN0033 a RN0035, RN0037 a RN0040
describe('Compra (e2e)', () => {
  let app: INestApplication<App>;
  let http: Http;
  let loja: ReturnType<typeof shop>;

  let customerId: number;
  let otherCustomerId: number;
  let addressId: number;
  let cardId: number;
  let declinedCardId: number;
  let otherCustomerCardId: number;

  const payWithCard = () => ({ ...CART, addressId, cardPayments: [{ creditCardId: cardId, amount: CART_TOTAL }] });

  beforeAll(async () => {
    ({ app, http } = await createTestApp());
    loja = shop(http);
    await loja.replenishStock();

    customerId = await loja.createCustomer('10000000001', 'compra@teste.com', 'Maria Compradora');
    otherCustomerId = await loja.createCustomer('10000000002', 'compra-outro@teste.com');
    addressId = await loja.createAddress(customerId);
    cardId = await loja.createCard(customerId, '5555444433334242');
    declinedCardId = await loja.createCard(customerId, '4111222233330000', 'Visa');
    otherCustomerCardId = await loja.createCard(otherCustomerId, '4111111111111111', 'Visa');
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Finalizar compra (RF0033 / RF0038)', () => {

    it('compra com endereço e cartão cadastrados fica EM PROCESSAMENTO', async () => {
      const response = await loja.checkout(customerId, payWithCard()).expect(201);

      expect(response.body).toMatchObject({
        status: 'PROCESSING', subtotal: CART_ITEMS_VALUE, freight: CART_FREIGHT, total: CART_TOTAL,
        items: CART.items,
        deliveryAddress: { street: 'Paulista', number: '1000', complement: 'Apto 42' },
        payments: [{ method: 'CREDIT_CARD', amount: CART_TOTAL, creditCardId: cardId, brand: 'Mastercard', lastFourDigits: '4242' }],
      });
    });

    it('RF0035 - aceita endereço novo informado só para esta compra', async () => {
      const response = await loja.checkout(customerId, {
        ...CART, deliveryAddress: NEW_ADDRESS, cardPayments: [{ creditCardId: cardId, amount: CART_TOTAL }],
      }).expect(201);

      expect(response.body.deliveryAddress).toMatchObject({ street: 'das Flores', number: '100' });
    });

    it('RF0036/RN0034 - divide o pagamento em cartão cadastrado e cartão novo', async () => {
      const response = await loja.checkout(customerId, {
        ...CART, addressId,
        cardPayments: [
          { creditCardId: cardId, amount: 60 },
          { brand: 'Elo', lastFourDigits: '2222', amount: 44.8 },
        ],
      }).expect(201);

      expect(response.body.payments).toHaveLength(2);
    });

    it('não aceita endereço, cartão ou cupom de outro cliente', async () => {
      const address = await loja.checkout(otherCustomerId, {
        ...CART, addressId, cardPayments: [{ creditCardId: otherCustomerCardId, amount: CART_TOTAL }],
      }).expect(400);
      expect(address.body.message).toBe('Endereço não encontrado para este cliente');

      const card = await loja.checkout(customerId, {
        ...CART, addressId, cardPayments: [{ creditCardId: otherCustomerCardId, amount: CART_TOTAL }],
      }).expect(400);
      expect(card.body.message).toBe('Cartão de crédito não encontrado para este cliente');

      await loja.createExchangeCoupon(otherCustomerId, 'COMPRA-OUTRO-30', 30);
      const coupon = await loja.checkout(customerId, {
        ...CART, addressId, couponCodes: ['COMPRA-OUTRO-30'], cardPayments: [{ creditCardId: cardId, amount: CART_TOTAL - 30 }],
      }).expect(400);
      expect(coupon.body.message).toBe('Cupom COMPRA-OUTRO-30 não pertence a este cliente');
    });

    it('cliente inexistente → 404', async () => {
      await loja.checkout(999999, payWithCard()).expect(404);
    });
  });

  describe('Regras de pagamento (RF0037 / RN0033 / RN0034 / RN0035)', () => {

    it('valor dos cartões precisa fechar o total da compra', async () => {
      const response = await loja.checkout(customerId, {
        ...CART, addressId, cardPayments: [{ creditCardId: cardId, amount: 100 }],
      }).expect(400);

      expect(response.body.message).toBe('O valor pago com cartões (R$ 100,00) deve ser igual ao valor restante (R$ 104,80)');
    });

    it('RN0034 - valor mínimo de R$ 10,00 por cartão', async () => {
      const response = await loja.checkout(customerId, {
        ...CART, addressId,
        cardPayments: [{ creditCardId: cardId, amount: 99.8 }, { brand: 'Visa', lastFourDigits: '1111', amount: 5 }],
      }).expect(400);

      expect(response.body.message).toBe('O valor mínimo por cartão é R$ 10,00');
    });

    it('RF0037 - paga com cupom de troca e cartão', async () => {
      await loja.createExchangeCoupon(customerId, 'COMPRA-TROCA-50', 50);

      const response = await loja.checkout(customerId, {
        ...CART, addressId, couponCodes: ['COMPRA-TROCA-50'], cardPayments: [{ creditCardId: cardId, amount: 54.8 }],
      }).expect(201);

      expect(response.body.payments).toEqual([
        { method: 'COUPON', amount: 50, couponCode: 'COMPRA-TROCA-50', couponType: 'EXCHANGE' },
        { method: 'CREDIT_CARD', amount: 54.8, creditCardId: cardId, brand: 'Mastercard', lastFourDigits: '4242' },
      ]);
    });

    it('RN0033 - apenas um cupom promocional por compra', async () => {
      const response = await loja.checkout(customerId, {
        ...CART, addressId, couponCodes: ['PROMO10', 'PROMO15'], cardPayments: [{ creditCardId: cardId, amount: 95 }],
      }).expect(400);

      expect(response.body.message).toBe('Apenas um cupom promocional pode ser utilizado por compra');
    });

    it('RN0035 - com cupom, restante abaixo de R$ 10,00 é pago em um único cartão', async () => {
      // Mockingbird R$ 23,40 + frete SP R$ 12,40 (0,6 kg) - PROMO30 = R$ 5,80
      const smallCart = { items: [{ ...CART.items[1] }], addressId, couponCodes: ['PROMO30'] };

      const split = await loja.checkout(customerId, {
        ...smallCart,
        cardPayments: [{ creditCardId: cardId, amount: 2.9 }, { brand: 'Visa', lastFourDigits: '1111', amount: 2.9 }],
      }).expect(400);
      expect(split.body.message).toBe('Com cupons, o restante abaixo de R$ 10,00 deve ser pago em um único cartão');

      const single = await loja.checkout(customerId, {
        ...smallCart, cardPayments: [{ creditCardId: cardId, amount: 5.8 }],
      }).expect(201);
      expect(single.body.payments[1]).toMatchObject({ method: 'CREDIT_CARD', amount: 5.8 });
    });
  });

  describe('Preço e frete calculados pela API (RF0052 / RF0034)', () => {

    it('ignora o preço e o frete adulterados na requisição', async () => {
      const tampered = {
        items: [{ ...GATSBY, unitPrice: 0.01, quantity: 2 }, { ...CART.items[1], unitPrice: 0.01 }],
        freight: 0, addressId,
      };

      const cheap = await loja.checkout(customerId, { ...tampered, cardPayments: [{ creditCardId: cardId, amount: 10 }] })
        .expect(400);
      expect(cheap.body.message).toBe('O valor pago com cartões (R$ 10,00) deve ser igual ao valor restante (R$ 104,80)');

      const response = await loja.checkout(customerId, { ...tampered, cardPayments: [{ creditCardId: cardId, amount: CART_TOTAL }] })
        .expect(201);
      expect(response.body).toMatchObject({
        items: CART.items, subtotal: CART_ITEMS_VALUE, freight: CART_FREIGHT, total: CART_TOTAL,
      });
    });

    it('frete pela região do estado de entrega', async () => {
      // Nordeste: R$ 28,00 + 1,6 kg x R$ 4,00 = R$ 34,40
      const response = await loja.checkout(customerId, {
        ...CART, deliveryAddress: { ...NEW_ADDRESS, state: 'BA' },
        cardPayments: [{ creditCardId: cardId, amount: 122.8 }],
      }).expect(201);

      expect(response.body).toMatchObject({ freight: 34.4, total: 122.8 });
    });

    it('recusa livro que não existe no catálogo', async () => {
      const response = await loja.checkout(customerId, {
        items: [{ bookId: 999999, quantity: 1 }], addressId, cardPayments: [{ creditCardId: cardId, amount: 50 }],
      }).expect(400);

      expect(response.body.message).toBe('O livro 999999 não está disponível para venda');
    });
  });

  describe('Validação dos dados do checkout', () => {

    it('recusa carrinho vazio, endereço ausente e cartão novo sem bandeira', async () => {
      const response = await loja.checkout(customerId, { items: [], freight: 20, cardPayments: [{ amount: 100 }] }).expect(400);

      expect(response.body.message).toEqual(expect.arrayContaining([
        'O pedido precisa ter ao menos um item',
        'Informe o endereço de entrega',
        expect.stringContaining('Informe os 4 últimos dígitos do cartão'),
        expect.stringContaining('Bandeira não permitida'),
      ]));
    });

    it('não permite definir o status pela requisição', async () => {
      const response = await loja.checkout(customerId, { ...payWithCard(), status: 'DELIVERED' }).expect(400);

      expect(response.body.message).toContain('property status should not exist');
    });
  });

  describe('Status da compra: EM PROCESSAMENTO → APROVADA → EM TRANSPORTE → ENTREGUE', () => {

    it('RN0037/RN0038, RF0039/RN0039 e RF0040/RN0040 - percorre todo o fluxo', async () => {
      const orderId = await loja.placeOrder(customerId, payWithCard());
      expect(await loja.orderStatus(customerId, orderId)).toBe('PROCESSING');

      const validated = await http.post(`/admin/orders/${orderId}/payment-validation`).expect(201);
      expect(validated.body).toMatchObject({ status: 'APPROVED', statusReason: null });
      expect(validated.body.customer).toEqual({ id: customerId, name: 'Maria Compradora', email: 'compra@teste.com' });

      await http.patch(`/admin/orders/${orderId}/dispatch`).expect(200);
      expect(await loja.orderStatus(customerId, orderId)).toBe('IN_TRANSIT');

      await http.patch(`/admin/orders/${orderId}/deliver`).expect(200);
      expect(await loja.orderStatus(customerId, orderId)).toBe('DELIVERED');
    });

    it('RN0038 - operadora recusa o cartão: REPROVADA com o motivo', async () => {
      const orderId = await loja.placeOrder(customerId, {
        ...CART, addressId, cardPayments: [{ creditCardId: declinedCardId, amount: CART_TOTAL }],
      });

      const validated = await http.post(`/admin/orders/${orderId}/payment-validation`).expect(201);

      expect(validated.body).toMatchObject({ status: 'REJECTED', statusReason: 'Cartão final 0000 recusado pela operadora' });
      await http.patch(`/admin/orders/${orderId}/dispatch`).expect(400);
    });

    it('impede ações fora da sequência de status', async () => {
      const orderId = await loja.placeOrder(customerId, payWithCard());

      const dispatch = await http.patch(`/admin/orders/${orderId}/dispatch`).expect(400);
      expect(dispatch.body.message).toBe('Não é possível despachar: o status atual é EM PROCESSAMENTO e deveria ser APROVADA');

      await http.post(`/admin/orders/${orderId}/payment-validation`).expect(201);
      await http.post(`/admin/orders/${orderId}/payment-validation`).expect(400);
      await http.patch(`/admin/orders/${orderId}/deliver`).expect(400);
    });

    it('administrador consulta compras filtrando por status', async () => {
      const response = await http.get('/admin/orders?status=REJECTED').expect(200);

      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body.every((order: { status: string }) => order.status === 'REJECTED')).toBe(true);
      await http.get('/admin/orders?status=QUALQUER').expect(400);
    });
  });

  describe('Consulta de compras (RF0025)', () => {

    it('lista as compras do cliente, mais recentes primeiro', async () => {
      const first = await loja.placeOrder(customerId, payWithCard());
      const second = await loja.placeOrder(customerId, payWithCard());

      const response = await http.get(`/customers/${customerId}/orders`).expect(200);
      const ids = response.body.map((order: { id: number }) => order.id);

      expect(ids.indexOf(second)).toBeLessThan(ids.indexOf(first));
    });

    it('não mostra compra de outro cliente', async () => {
      const orderId = await loja.placeOrder(customerId, payWithCard());

      await http.get(`/customers/${otherCustomerId}/orders/${orderId}`).expect(404);
    });
  });
});
