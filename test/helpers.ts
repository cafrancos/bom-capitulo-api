import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { createValidationPipe } from './../src/common/validation.pipe';

// Preparação compartilhada pelos testes e2e de vendas

export type Http = ReturnType<typeof request>;

export async function createTestApp(): Promise<{ app: INestApplication<App>; http: Http }> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication<INestApplication<App>>();
  app.useGlobalPipes(createValidationPipe());
  await app.init();
  return { app, http: request(app.getHttpServer()) };
}

// Livros mockados: id, título e preço vêm do carrinho
export const DOM_CASMURRO = { bookId: 1, title: 'Dom Casmurro', unitPrice: 40 };
export const O_CORTICO = { bookId: 2, title: 'O Cortiço', unitPrice: 25 };

// 2 x Dom Casmurro (R$ 40,00) + 1 x O Cortiço (R$ 25,00) + R$ 15,00 de frete = R$ 120,00
export const CART = {
  items: [{ ...DOM_CASMURRO, quantity: 2 }, { ...O_CORTICO, quantity: 1 }],
  freight: 15,
};
export const CART_TOTAL = 120;
export const CART_ITEMS_VALUE = 105;

export const NEW_ADDRESS = {
  residenceType: 'Apartamento', streetType: 'Rua', street: 'das Flores', number: '100',
  neighborhood: 'Centro', zipCode: '01001-000', city: 'São Paulo', state: 'SP', country: 'Brasil',
};

// Ações da loja usadas como pré-condição nos testes
export function shop(http: Http) {
  return {
    async createCustomer(cpf: string, email: string, name = 'Cliente Teste'): Promise<number> {
      const response = await http.post('/customers').send({
        name, cpf, email, gender: 'Feminino', birthDate: '1995-05-10',
        password: 'Senha@123', confirmPassword: 'Senha@123',
      }).expect(201);
      return response.body.id;
    },

    async createAddress(customerId: number): Promise<number> {
      const response = await http.post(`/customers/${customerId}/addresses`).send({
        identifierName: 'Casa', residenceType: 'Casa', streetType: 'Avenida', street: 'Paulista',
        number: '1000', complement: 'Apto 42', neighborhood: 'Bela Vista', zipCode: '01310-100',
        city: 'São Paulo', state: 'SP', country: 'Brasil',
      }).expect(201);
      return response.body.id;
    },

    // Simulação da operadora: cartões com final 0000 são recusados
    async createCard(customerId: number, cardNumber: string, brand = 'Mastercard'): Promise<number> {
      const response = await http.post(`/customers/${customerId}/credit-cards`).send({
        cardNumber, holderName: 'CLIENTE TESTE', brand, cvv: '123',
        expirationMonth: '12', expirationYear: '2030',
      }).expect(201);
      return response.body.id;
    },

    async createExchangeCoupon(customerId: number, code: string, value: number): Promise<void> {
      await http.post(`/customers/${customerId}/coupons`).send({ code, value }).expect(201);
    },

    checkout(customerId: number, body: object) {
      return http.post(`/customers/${customerId}/orders`).send(body);
    },

    async placeOrder(customerId: number, body: object): Promise<number> {
      const response = await http.post(`/customers/${customerId}/orders`).send(body).expect(201);
      return response.body.id;
    },

    // Compra aprovada, despachada e entregue
    async deliver(orderId: number): Promise<void> {
      await http.post(`/admin/orders/${orderId}/payment-validation`).expect(201);
      await http.patch(`/admin/orders/${orderId}/dispatch`).expect(200);
      await http.patch(`/admin/orders/${orderId}/deliver`).expect(200);
    },

    async orderStatus(customerId: number, orderId: number): Promise<string> {
      return (await http.get(`/customers/${customerId}/orders/${orderId}`).expect(200)).body.status;
    },

    async availableCoupons(customerId: number): Promise<Array<{ code: string; value: number }>> {
      return (await http.get(`/customers/${customerId}/coupons`).expect(200)).body;
    },

    // RF0051 - entrada em estoque para os livros usados nas compras dos testes
    async replenishStock(bookIds = [1, 2, 3], quantity = 1000): Promise<void> {
      for (const bookId of bookIds) {
        // RN0050 - entrada com custo, fornecedor e data (o custo de teste fica abaixo dos custos do catálogo e não muda o preço)
        await http.post(`/admin/stock/${bookId}/entries`).send({ quantity, costValue: 1, supplierId: 1, entryDate: '2026-01-01' }).expect(201);
      }
    },

    async stockOf(bookId: number): Promise<{ quantity: number; reserved: number; blocked: number; available: number }> {
      const response = await http.get('/admin/stock').expect(200);
      return response.body.find((position: { bookId: number }) => position.bookId === bookId);
    },
  };
}
