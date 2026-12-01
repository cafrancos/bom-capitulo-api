import { IsDateString, IsInt, IsNumber, IsPositive, Min } from 'class-validator';

// RF0051/RN0050 - entrada em estoque: quantidade, valor de custo, fornecedor e data de entrada são obrigatórios
export class StockEntryDto {
  // RN0061 - quantidade maior que zero
  @IsInt({ message: 'Quantidade deve ser um número inteiro' })
  @Min(1, { message: 'Não é permitida entrada em estoque com quantidade igual a zero' })
  quantity: number;

  // RN0062 - todo item deve ter valor de custo
  @IsNumber({}, { message: 'Informe o valor de custo' })
  @IsPositive({ message: 'O valor de custo deve ser maior que zero' })
  costValue: number;

  @IsInt({ message: 'Informe o fornecedor' })
  supplierId: number;

  // RNF0064 - data de entrada obrigatória
  @IsDateString({}, { message: 'Informe a data de entrada (AAAA-MM-DD)' })
  entryDate: string;
}

// Ajuste de inventário: nova quantidade física do livro
export class StockAdjustmentDto {
  @IsInt({ message: 'Quantidade deve ser um número inteiro' })
  @Min(0, { message: 'Quantidade não pode ser negativa' })
  quantity: number;
}
