import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { createValidationPipe } from './../src/common/validation.pipe';

// Um cliente só pode alterar ou remover os próprios endereços, telefones e cartões
describe('Cadastros do cliente (e2e)', () => {
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;

  let ownerId: number;
  let otherId: number;
  let addressId: number;
  let phoneId: number;
  let cardId: number;

  async function createCustomer(cpf: string, email: string): Promise<number> {
    const response = await http.post('/customers').send({
      name: 'Cliente', cpf, email, gender: 'Feminino', birthDate: '1990-01-01',
      password: 'Senha@123', confirmPassword: 'Senha@123',
    }).expect(201);
    return response.body.id;
  }

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(createValidationPipe());
    await app.init();
    http = request(app.getHttpServer());

    ownerId = await createCustomer('33333333333', 'dona@teste.com');
    otherId = await createCustomer('44444444444', 'outra@teste.com');

    addressId = (await http.post(`/customers/${ownerId}/addresses`).send({
      identifierName: 'Casa', residenceType: 'Casa', streetType: 'Rua', street: 'A', number: '1',
      neighborhood: 'Centro', zipCode: '01001-000', city: 'São Paulo', state: 'SP', country: 'Brasil',
    }).expect(201)).body.id;

    phoneId = (await http.post(`/customers/${ownerId}/phones`).send({
      type: 'Celular', areaCode: '11', number: '912345678',
    }).expect(201)).body.id;

    cardId = (await http.post(`/customers/${ownerId}/credit-cards`).send({
      cardNumber: '4111111111111111', holderName: 'DONA', brand: 'Visa', cvv: '123',
      expirationMonth: '12', expirationYear: '2030',
    }).expect(201)).body.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe.each([
    ['endereço', 'addresses', () => addressId, { number: '2' }],
    ['telefone', 'phones', () => phoneId, { number: '987654321' }],
    ['cartão', 'credit-cards', () => cardId, { holderName: 'OUTRO NOME' }],
  ])('%s', (_label, resource, id, changes) => {

    it('outro cliente não consegue alterar → 404', async () => {
      await http.patch(`/customers/${otherId}/${resource}/${id()}`).send(changes).expect(404);
    });

    it('outro cliente não consegue remover → 404', async () => {
      await http.delete(`/customers/${otherId}/${resource}/${id()}`).expect(404);
    });

    it('o próprio cliente altera e remove', async () => {
      await http.patch(`/customers/${ownerId}/${resource}/${id()}`).send(changes).expect(200);
      await http.delete(`/customers/${ownerId}/${resource}/${id()}`).expect(200);
    });
  });

  describe('alteração de cliente', () => {

    it('recusa e-mail que já pertence a outro cliente → 409', async () => {
      const response = await http.patch(`/customers/${ownerId}`).send({ email: 'outra@teste.com' }).expect(409);

      expect(response.body.message).toBe('E-mail já cadastrado');
    });

    it('permite manter o próprio e-mail', async () => {
      await http.patch(`/customers/${ownerId}`).send({ email: 'dona@teste.com', name: 'Dona' }).expect(200);
    });
  });
});
