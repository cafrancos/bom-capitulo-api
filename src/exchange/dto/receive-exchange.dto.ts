import { IsBoolean } from 'class-validator';

// RF0044 - o administrador informa se os itens trocados retornam ao estoque
export class ReceiveExchangeDto {
  @IsBoolean({ message: 'Informe se os itens retornam ao estoque (returnToStock: true ou false)' })
  returnToStock: boolean;
}
