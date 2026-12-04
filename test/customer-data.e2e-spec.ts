import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { createValidationPipe } from './../src/common/validation.pipe';
import { customerPayload, ADDRESS } from './helpers';

// Dados obrigatórios do cliente (RN0021, RN0022, RN0026) e posse dos cadastros:
// um cliente só pode alterar ou remover os próprios endereços, telefones e cartões
describe('Cadastros do cliente (e2e)', () => {
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;

  let ownerId: number;
  let otherId: number;
  let addressId: number;
  let phoneId: number;
  let cardId: number;

  async function createCustomer(cpf: string, email: string): Promise<number> {
    const response = await http.post('/customers').send(customerPayload(cpf, email)).expect(201);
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

  describe('dados obrigatórios no cadastro (RN0021 / RN0022 / RN0026)', () => {

    it('cadastra o cliente com o telefone e os endereços de cobrança e de entrega', async () => {
      const id = await createCustomer('55555555555', 'completo@teste.com');

      const phones = (await http.get(`/customers/${id}/phones`).expect(200)).body;
      const addresses = (await http.get(`/customers/${id}/addresses`).expect(200)).body;
      expect(phones).toEqual([expect.objectContaining({ type: 'Celular', areaCode: '11', number: '912345678' })]);
      expect(addresses.map((address: { identifierName: string }) => address.identifierName).sort()).toEqual(['Cobrança', 'Entrega']);
    });

    it.each([
      ['telefone', 'phone', 'Telefone é obrigatório'],
      ['endereço de cobrança', 'billingAddress', 'Endereço de cobrança é obrigatório'],
      ['endereço de entrega', 'deliveryAddress', 'Endereço de entrega é obrigatório'],
    ])('recusa o cadastro sem %s', async (_label, field, message) => {
      const payload: Record<string, unknown> = customerPayload('66666666666', 'incompleto@teste.com');
      delete payload[field];

      const response = await http.post('/customers').send(payload).expect(400);

      expect(response.body.message).toContain(message);
    });

    it('valida os campos do telefone e do endereço', async () => {
      const response = await http.post('/customers').send({
        ...customerPayload('66666666666', 'incompleto@teste.com'),
        phone: { type: 'Celular', areaCode: '', number: '123' },
        billingAddress: { ...ADDRESS, street: '' },
      }).expect(400);

      expect(response.body.message).toEqual(expect.arrayContaining([
        expect.stringContaining('DDD é obrigatório'),
        expect.stringContaining('Número deve ter 8 ou 9 dígitos'),
        expect.stringContaining('Logradouro é obrigatório'),
      ]));
    });

    it('cadastro recusado não grava o cliente', async () => {
      const payload: Record<string, unknown> = customerPayload('77777777777', 'sem-endereco@teste.com');
      delete payload.deliveryAddress;
      await http.post('/customers').send(payload).expect(400);

      // O mesmo CPF e e-mail continuam livres
      await createCustomer('77777777777', 'sem-endereco@teste.com');
    });
  });

  describe('o cliente mantém os dados obrigatórios (RN0021 / RN0022 / RN0026)', () => {
    let customerId: number;
    let addresses: { id: number; identifierName: string }[];

    beforeAll(async () => {
      customerId = await createCustomer('88888888888', 'obrigatorios@teste.com');
      addresses = (await http.get(`/customers/${customerId}/addresses`).expect(200)).body;
    });

    const idOf = (name: string) => addresses.find(address => address.identifierName === name)!.id;

    it.each([
      ['Cobrança', 'cobrança'],
      ['Entrega', 'entrega'],
    ])('não remove o único endereço de %s', async (name, kind) => {
      const response = await http.delete(`/customers/${customerId}/addresses/${idOf(name)}`).expect(400);
      expect(response.body.message).toBe(`É obrigatório manter ao menos um endereço de ${kind} cadastrado`);
    });

    it('não troca o tipo do único endereço de cobrança', async () => {
      const response = await http.patch(`/customers/${customerId}/addresses/${idOf('Cobrança')}`)
        .send({ identifierName: 'Casa' }).expect(400);
      expect(response.body.message).toBe('É obrigatório manter ao menos um endereço de cobrança cadastrado');
    });

    it('com outro endereço de cobrança, o primeiro pode ser removido', async () => {
      await http.post(`/customers/${customerId}/addresses`).send({ ...ADDRESS, identifierName: 'Cobrança' }).expect(201);
      await http.delete(`/customers/${customerId}/addresses/${idOf('Cobrança')}`).expect(200);
    });

    it('não remove o único telefone', async () => {
      const [phone] = (await http.get(`/customers/${customerId}/phones`).expect(200)).body;
      const response = await http.delete(`/customers/${customerId}/phones/${phone.id}`).expect(400);
      expect(response.body.message).toBe('É obrigatório manter ao menos um telefone cadastrado');
    });

    it('não aceita telefone ou endereço na alteração do cliente (têm rotas próprias)', async () => {
      const response = await http.patch(`/customers/${customerId}`).send({ phone: { type: 'Celular' } }).expect(400);
      expect(response.body.message).toContain('property phone should not exist');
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
