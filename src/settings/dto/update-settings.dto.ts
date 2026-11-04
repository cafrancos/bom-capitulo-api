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
}
