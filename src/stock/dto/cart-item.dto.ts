import { IsInt, IsPositive, Min } from 'class-validator';

export class AddCartItemDto {
  @IsInt({ message: 'Livro inválido' })
  @IsPositive({ message: 'Livro inválido' })
  bookId: number;

  @IsInt({ message: 'Quantidade deve ser um número inteiro' })
  @Min(1, { message: 'Quantidade mínima por item é 1' })
  quantity: number;
}

export class UpdateCartItemDto {
  @IsInt({ message: 'Quantidade deve ser um número inteiro' })
  @Min(1, { message: 'Quantidade mínima por item é 1' })
  quantity: number;
}
