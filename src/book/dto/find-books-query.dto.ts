import { IsOptional, IsString } from 'class-validator';

// Busca no catálogo do site (somente livros ativos)
export class FindBooksQueryDto {
  @IsOptional()
  @IsString()
  category?: string;

  // Busca por título ou autor
  @IsOptional()
  @IsString()
  q?: string;
}
