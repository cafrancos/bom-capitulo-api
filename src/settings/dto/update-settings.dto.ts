import { IsInt, IsOptional, Min } from 'class-validator';

export class UpdateSettingsDto {
  @IsOptional()
  @IsInt({ message: 'O prazo do carrinho deve ser um número inteiro de segundos' })
  @Min(1, { message: 'O prazo do carrinho deve ser de pelo menos 1 segundo' })
  cartReservationSeconds?: number;

  @IsOptional()
  @IsInt({ message: 'O aviso de expiração deve ser um número inteiro de segundos' })
  @Min(0, { message: 'O aviso de expiração não pode ser negativo' })
  cartExpirationWarningSeconds?: number;

  @IsOptional()
  @IsInt({ message: 'O atraso da validação do pagamento deve ser um número inteiro de segundos' })
  @Min(0, { message: 'O atraso da validação do pagamento não pode ser negativo' })
  paymentValidationDelaySeconds?: number;

  @IsOptional()
  @IsInt({ message: 'O limite de novos dados para retreinar o chatbot deve ser um número inteiro' })
  @Min(1, { message: 'O limite de novos dados para retreinar o chatbot deve ser de pelo menos 1' })
  chatbotRetrainMinNewData?: number;

  @IsOptional()
  @IsInt({ message: 'O valor mínimo de vendas para manter o livro ativo deve ser um número inteiro' })
  @Min(0, { message: 'O valor mínimo de vendas não pode ser negativo' })
  bookAutoInactivationMinSalesValue?: number;

  @IsOptional()
  @IsInt({ message: 'O período de vendas da inativação automática deve ser um número inteiro de dias' })
  @Min(1, { message: 'O período de vendas deve ser de pelo menos 1 dia' })
  bookAutoInactivationDays?: number;
}
