import { IsString, IsNotEmpty, IsNumber, IsPositive, IsOptional, IsDateString } from 'class-validator';


export class CreateCouponDto {

  @IsString({ message: 'Código do cupom deve ser um texto' })
  @IsNotEmpty({ message: 'Código do cupom é obrigatório' })
  code: string;

  @IsNumber({}, { message: 'Valor do cupom deve ser numérico' })
  @IsPositive({ message: 'Valor do cupom deve ser maior que zero' })
  value: number;

  @IsOptional()
  @IsDateString({}, { message: 'Data de validade inválida. Use AAAA-MM-DD' })
  expirationDate?: string;

}
