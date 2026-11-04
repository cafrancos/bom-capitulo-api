import { IsInt, Min } from 'class-validator';

// RF0051/RN0061 - entrada em estoque com quantidade maior que zero
export class StockEntryDto {
  @IsInt({ message: 'Quantidade deve ser um número inteiro' })
  @Min(1, { message: 'Não é permitida entrada em estoque com quantidade igual a zero' })
  quantity: number;
}

// Ajuste de inventário: nova quantidade física do livro
export class StockAdjustmentDto {
  @IsInt({ message: 'Quantidade deve ser um número inteiro' })
  @Min(0, { message: 'Quantidade não pode ser negativa' })
  quantity: number;
}
