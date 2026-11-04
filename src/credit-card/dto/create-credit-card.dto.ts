import { IsString, IsNotEmpty, IsBoolean,
         IsOptional, Length, Matches, IsIn } from 'class-validator';
import { ALLOWED_CARD_BRANDS } from '../../common/card-brands';

export class CreateCreditCardDto {

  //Número do cartão (apenas números, 16 dígitos)
  @IsString({ message: 'Número do cartão deve ser um texto' })
  @IsNotEmpty({ message: 'Número do cartão é obrigatório' })
  @Length(16, 16, { message: 'Número do cartão deve ter 16 dígitos' })
  @Matches(/^[0-9]+$/, { message: 'Número do cartão deve conter apenas números' })
  cardNumber: string;

  //Nome impresso no cartão
  @IsString({ message: 'Nome deve ser um texto' })
  @IsNotEmpty({ message: 'Nome impresso no cartão é obrigatório' })
  holderName: string;

  //Bandeira do cartão
  @IsString({ message: 'Bandeira deve ser um texto' })
  @IsNotEmpty({ message: 'Bandeira é obrigatória. Ex: Visa, Mastercard, Elo' })
  @IsIn(ALLOWED_CARD_BRANDS, { message: `Bandeira não permitida. Aceitas: ${ALLOWED_CARD_BRANDS.join(', ')}` })
  brand: string;

  //Código de segurança (3 ou 4 dígitos)
  @IsString({ message: 'CVV deve ser um texto' })
  @IsNotEmpty({ message: 'Código de segurança é obrigatório' })
  @Length(3, 4, { message: 'CVV deve ter 3 ou 4 dígitos' })
  @Matches(/^[0-9]+$/, { message: 'CVV deve conter apenas números' })
  cvv: string;

  // Mês de expiração
  @IsString({ message: 'Mês de expiração deve ser um texto' })
  @IsNotEmpty({ message: 'Mês de expiração é obrigatório' })
  @Length(2, 2, { message: 'Mês deve ter 2 dígitos. Ex: 01, 12' })
  @Matches(/^(0[1-9]|1[0-2])$/, { message: 'Mês inválido. Use formato MM. Ex: 01, 12' })
  expirationMonth: string;

  // Ano de expiração
  @IsString({ message: 'Ano de expiração deve ser um texto' })
  @IsNotEmpty({ message: 'Ano de expiração é obrigatório' })
  @Length(4, 4, { message: 'Ano deve ter 4 dígitos. Ex: 2027' })
  @Matches(/^[0-9]+$/, { message: 'Ano deve conter apenas números' })
  expirationYear: string;

  //Cartão preferencial
  @IsOptional()
  @IsBoolean({ message: 'isPreferred deve ser true ou false' })
  isPreferred?: boolean;

}
