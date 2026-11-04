import { Type } from 'class-transformer';
import {
  IsArray, ArrayMinSize, ValidateNested, IsInt, IsPositive, Min, IsOptional, IsString, MaxLength,
} from 'class-validator';

export class ExchangeItemDto {
  @IsInt({ message: 'Livro inválido' })
  @IsPositive({ message: 'Livro inválido' })
  bookId: number;

  @IsInt({ message: 'Quantidade deve ser um número inteiro' })
  @Min(1, { message: 'Quantidade mínima para troca é 1' })
  quantity: number;
}

// RF0041 - itens da compra a serem trocados; sem itens, troca a compra inteira
export class CreateExchangeDto {
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1, { message: 'Selecione ao menos um item para troca' })
  @ValidateNested({ each: true })
  @Type(() => ExchangeItemDto)
  items?: ExchangeItemDto[];

  @IsOptional()
  @IsString({ message: 'Motivo deve ser um texto' })
  @MaxLength(500, { message: 'Motivo deve ter no máximo 500 caracteres' })
  reason?: string;
}
