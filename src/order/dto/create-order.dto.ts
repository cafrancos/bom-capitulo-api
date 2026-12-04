import { Type } from 'class-transformer';
import {
  IsArray, ArrayMinSize, ValidateNested, IsInt, IsPositive, Min, IsNumber,
  IsString, IsNotEmpty, IsOptional, Length, Matches, IsIn, ValidateIf,
} from 'class-validator';
import { ALLOWED_CARD_BRANDS } from '../../common/card-brands';

// RF0031/RF0032 - itens do carrinho. A API usa só o livro e a quantidade: título e preço
// vêm do cadastro do livro, mesmo que a tela os envie.
export class OrderItemDto {
  @IsInt({ message: 'Livro inválido' })
  @IsPositive({ message: 'Livro inválido' })
  bookId: number;

  @IsOptional()
  @IsString({ message: 'Título do livro deve ser um texto' })
  title?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Preço unitário deve ser numérico' })
  unitPrice?: number;

  @IsInt({ message: 'Quantidade deve ser um número inteiro' })
  @Min(1, { message: 'Quantidade mínima por item é 1' })
  quantity: number;
}

// RF0035/RN0023 - endereço de entrega (cadastrado ou informado na compra)
export class DeliveryAddressDto {
  @IsOptional()
  @IsString({ message: 'Nome do endereço deve ser um texto' })
  identifierName?: string;

  @IsString({ message: 'Tipo de residência deve ser um texto' })
  @IsNotEmpty({ message: 'Tipo de residência é obrigatório' })
  residenceType: string;

  @IsString({ message: 'Tipo de logradouro deve ser um texto' })
  @IsNotEmpty({ message: 'Tipo de logradouro é obrigatório' })
  streetType: string;

  @IsString({ message: 'Logradouro deve ser um texto' })
  @IsNotEmpty({ message: 'Logradouro é obrigatório' })
  street: string;

  @IsString({ message: 'Número deve ser um texto' })
  @IsNotEmpty({ message: 'Número é obrigatório' })
  number: string;

  @IsOptional()
  @IsString({ message: 'Complemento deve ser um texto' })
  complement?: string;

  @IsString({ message: 'Bairro deve ser um texto' })
  @IsNotEmpty({ message: 'Bairro é obrigatório' })
  neighborhood: string;

  @IsString({ message: 'CEP deve ser um texto' })
  @IsNotEmpty({ message: 'CEP é obrigatório' })
  zipCode: string;

  @IsString({ message: 'Cidade deve ser um texto' })
  @IsNotEmpty({ message: 'Cidade é obrigatória' })
  city: string;

  @IsString({ message: 'Estado deve ser um texto' })
  @Length(2, 2, { message: 'Estado deve ter 2 caracteres. Ex: SP' })
  state: string;

  @IsString({ message: 'País deve ser um texto' })
  @IsNotEmpty({ message: 'País é obrigatório' })
  country: string;

  @IsOptional()
  @IsString({ message: 'Observações deve ser um texto' })
  notes?: string;
}

// RF0036/RN0034 - pagamento com cartão (cadastrado ou informado só para esta compra)
export class CardPaymentDto {
  @IsOptional()
  @IsInt({ message: 'Cartão inválido' })
  creditCardId?: number;

  // Bandeira e dígitos só são exigidos para cartão não cadastrado (os do cadastro são usados)
  @ValidateIf(card => card.creditCardId === undefined)
  @IsIn(ALLOWED_CARD_BRANDS, { message: `Bandeira não permitida. Aceitas: ${ALLOWED_CARD_BRANDS.join(', ')}` })
  brand?: string;

  @ValidateIf(card => card.creditCardId === undefined)
  @Matches(/^[0-9]{4}$/, { message: 'Informe os 4 últimos dígitos do cartão' })
  lastFourDigits?: string;

  @IsNumber({}, { message: 'Valor do cartão deve ser numérico' })
  @IsPositive({ message: 'Valor do cartão deve ser maior que zero' })
  amount: number;
}

export class CreateOrderDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'O pedido precisa ter ao menos um item' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  // RF0034 - frete mostrado na tela; a API calcula o seu a partir dos itens e do endereço
  @IsOptional()
  @IsNumber({}, { message: 'Frete deve ser numérico' })
  @Min(0, { message: 'Frete não pode ser negativo' })
  freight?: number;

  // RF0035 - endereço cadastrado do cliente...
  @IsOptional()
  @IsInt({ message: 'Endereço inválido' })
  addressId?: number;

  // ...ou informado só para esta compra (obrigatório quando não há addressId)
  @ValidateIf(order => order.addressId === undefined)
  @ValidateNested()
  @Type(() => DeliveryAddressDto)
  @IsNotEmpty({ message: 'Informe o endereço de entrega' })
  deliveryAddress?: DeliveryAddressDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CardPaymentDto)
  cardPayments: CardPaymentDto[];

  // RF0037 - cupons de troca e promocionais
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  couponCodes?: string[];
}
