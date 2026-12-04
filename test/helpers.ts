import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { createValidationPipe } from './../src/common/validation.pipe';
import { TokenService } from './../src/auth/token.service';

// Preparação compartilhada pelos testes e2e de vendas

export type Http = ReturnType<typeof request>;

export async function createTestApp(): Promise<{ app: INestApplication<App>; http: Http }> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication<INestApplication<App>>();
  app.useGlobalPipes(createValidationPipe());

  // Pedidos, trocas, estoque, parâmetros e log exigem o login do administrador. Nos testes de venda,
  // a requisição sem Authorization age como administrador. Para testar o acesso negado, envie o
  // token de um cliente ou o cabeçalho x-sem-login (ver withoutLogin).
  const adminToken = moduleFixture.get(TokenService).sign('ADMIN', 'admin');
  const adminRoutes = /^\/admin\/(orders|exchanges|stock|settings|transaction-logs)(\/|$)/;
  app.use((req: { path: string; headers: Record<string, string | undefined> }, _res: unknown, next: () => void) => {
    if (adminRoutes.test(req.path) && req.headers.authorization === undefined && req.headers['x-sem-login'] === undefined) {
      req.headers.authorization = `Bearer ${adminToken}`;
    }
    next();
  });

  await app.init();
  return { app, http: request(app.getHttpServer()) };
}

// Livros do catálogo implantado: a API usa o preço do cadastro e calcula o frete (RF0052 / RF0034)
export const GATSBY = { bookId: 1, title: 'The Great Gatsby', unitPrice: 32.5 };          // 0,5 kg
export const MOCKINGBIRD = { bookId: 2, title: 'To Kill a Mockingbird', unitPrice: 23.4 }; // 0,6 kg

// 2 x Gatsby (R$ 32,50) + 1 x Mockingbird (R$ 23,40) = R$ 88,40
// Frete para SP: R$ 10,00 + 1,6 kg x R$ 4,00 = R$ 16,40. Total: R$ 104,80
export const CART = {
  items: [{ ...GATSBY, quantity: 2 }, { ...MOCKINGBIRD, quantity: 1 }],
};
export const CART_ITEMS_VALUE = 88.4;
export const CART_FREIGHT = 16.4;
export const CART_TOTAL = 104.8;

// Endereço usado nos cadastros dos testes
export const ADDRESS = {
  residenceType: 'Casa', streetType: 'Rua', street: 'das Flores', number: '100',
  neighborhood: 'Centro', zipCode: '01001-000', city: 'São Paulo', state: 'SP', country: 'Brasil',
};

// RN0021/RN0022/RN0026 - o cadastro exige telefone e endereços de cobrança e de entrega
export function customerPayload(cpf: string, email: string) {
  return {
    name: 'Cliente Teste', cpf, email, gender: 'Feminino', birthDate: '1995-05-10',
    password: 'Senha@123', confirmPassword: 'Senha@123',
    phone: { type: 'Celular', areaCode: '11', number: '912345678' },
    billingAddress: ADDRESS,
    deliveryAddress: ADDRESS,
  };
}

// Cabeçalho que desliga o login automático de administrador dos testes
export const withoutLogin = { 'x-sem-login': '1' };

export const NEW_ADDRESS = {
  residenceType: 'Apartamento', streetType: 'Rua', street: 'das Flores', number: '100',
  neighborhood: 'Centro', zipCode: '01001-000', city: 'São Paulo', state: 'SP', country: 'Brasil',
};

// Ações da loja usadas como pré-condição nos testes
export function shop(http: Http) {
  return {
    async createCustomer(cpf: string, email: string, name = 'Cliente Teste'): Promise<number> {
      const response = await http.post('/customers').send({ ...customerPayload(cpf, email), name }).expect(201);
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
