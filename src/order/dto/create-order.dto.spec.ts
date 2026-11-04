import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { CreateOrderDto } from './create-order.dto';

const validAddress = {
  residenceType: 'Casa', streetType: 'Rua', street: 'das Flores', number: '100',
  neighborhood: 'Centro', zipCode: '01001-000', city: 'São Paulo', state: 'SP', country: 'Brasil',
};

function payload(overrides: Record<string, unknown> = {}) {
  return {
    items: [{ bookId: 1, title: 'Dom Casmurro', unitPrice: 40, quantity: 2 }],
    freight: 20,
    deliveryAddress: validAddress,
    cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 100 }],
    ...overrides,
  };
}

// Todas as mensagens de erro, inclusive dos objetos aninhados
function messages(errors: ValidationError[]): string[] {
  return errors.flatMap(error => [
    ...Object.values(error.constraints ?? {}),
    ...messages(error.children ?? []),
  ]);
}

async function validateOrder(data: Record<string, unknown>) {
  return messages(await validate(plainToInstance(CreateOrderDto, data)));
}

describe('CreateOrderDto (validação do checkout)', () => {

  it('aceita um pedido válido com endereço e cartão novos', async () => {
    await expect(validateOrder(payload())).resolves.toEqual([]);
  });

  it('aceita cartão cadastrado informando só creditCardId e valor', async () => {
    await expect(validateOrder(payload({ cardPayments: [{ creditCardId: 7, amount: 100 }] }))).resolves.toEqual([]);
  });

  it('aceita endereço cadastrado informando só addressId', async () => {
    await expect(validateOrder(payload({ deliveryAddress: undefined, addressId: 3 }))).resolves.toEqual([]);
  });

  it('exige endereço de entrega quando não há addressId', async () => {
    await expect(validateOrder(payload({ deliveryAddress: undefined })))
      .resolves.toContain('Informe o endereço de entrega');
  });

  it('valida os campos do endereço informado', async () => {
    const errors = await validateOrder(payload({ deliveryAddress: { ...validAddress, state: 'SPP', street: '' } }));

    expect(errors).toEqual(expect.arrayContaining(['Estado deve ter 2 caracteres. Ex: SP', 'Logradouro é obrigatório']));
  });

  it('exige ao menos um item no carrinho', async () => {
    await expect(validateOrder(payload({ items: [] }))).resolves.toContain('O pedido precisa ter ao menos um item');
  });

  it('exige quantidade mínima 1 por item', async () => {
    await expect(validateOrder(payload({ items: [{ bookId: 1, title: 'Livro', unitPrice: 10, quantity: 0 }] })))
      .resolves.toContain('Quantidade mínima por item é 1');
  });

  it('recusa frete negativo', async () => {
    await expect(validateOrder(payload({ freight: -1 }))).resolves.toContain('Frete não pode ser negativo');
  });

  it('exige bandeira e 4 dígitos para cartão não cadastrado', async () => {
    const errors = await validateOrder(payload({ cardPayments: [{ amount: 100 }] }));

    expect(errors).toEqual(expect.arrayContaining([
      expect.stringContaining('Bandeira não permitida'),
      'Informe os 4 últimos dígitos do cartão',
    ]));
  });

  it('RN0025 - recusa bandeira não registrada no sistema', async () => {
    const errors = await validateOrder(payload({ cardPayments: [{ brand: 'Diners', lastFourDigits: '1111', amount: 100 }] }));

    expect(errors).toContain('Bandeira não permitida. Aceitas: Visa, Mastercard, Elo, American Express');
  });

  it('recusa valor de cartão zerado', async () => {
    await expect(validateOrder(payload({ cardPayments: [{ brand: 'Visa', lastFourDigits: '1111', amount: 0 }] })))
      .resolves.toContain('Valor do cartão deve ser maior que zero');
  });
});
