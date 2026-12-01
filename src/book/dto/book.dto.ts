import { Type } from 'class-transformer';
import {
  ArrayMinSize, IsArray, IsBoolean, IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Matches, Max,
  MaxLength, Min, MinLength, ValidateNested,
} from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class DimensionsDto {
  @IsNumber({}, { message: 'Altura deve ser um número' })
  @IsPositive({ message: 'Altura deve ser maior que zero' })
  height: number;

  @IsNumber({}, { message: 'Largura deve ser um número' })
  @IsPositive({ message: 'Largura deve ser maior que zero' })
  width: number;

  @IsNumber({}, { message: 'Peso deve ser um número' })
  @IsPositive({ message: 'Peso deve ser maior que zero' })
  weight: number;

  @IsNumber({}, { message: 'Profundidade deve ser um número' })
  @IsPositive({ message: 'Profundidade deve ser maior que zero' })
  depth: number;
}

// RF0011/RN0011 - todos os dados são obrigatórios no cadastro
export class CreateBookDto {
  @IsString() @IsNotEmpty({ message: 'Informe o título' }) @MaxLength(200)
  title: string;

  // Autor e editora pelo nome: se ainda não existirem, entram nas tabelas de domínio
  @IsString() @IsNotEmpty({ message: 'Informe o autor' }) @MaxLength(150)
  author: string;

  // RN0012 - uma ou mais categorias; a primeira é a principal
  @IsArray({ message: 'Informe as categorias' })
  @ArrayMinSize(1, { message: 'Informe ao menos uma categoria' })
  @IsString({ each: true })
  categories: string[];

  @IsInt({ message: 'Ano deve ser um número inteiro' }) @Min(1400, { message: 'Ano inválido' }) @Max(2100, { message: 'Ano inválido' })
  year: number;

  @IsString() @IsNotEmpty({ message: 'Informe a editora' }) @MaxLength(150)
  publisher: string;

  @IsString() @IsNotEmpty({ message: 'Informe a edição' }) @MaxLength(50)
  edition: string;

  @IsString() @Matches(/^(\d{9}[\dXx]|\d{13})$/, { message: 'ISBN deve ter 10 ou 13 dígitos, sem traços' })
  isbn: string;

  @IsInt({ message: 'Número de páginas deve ser inteiro' }) @Min(1, { message: 'Número de páginas deve ser maior que zero' })
  pageCount: number;

  @IsString() @MinLength(10, { message: 'A sinopse deve ter pelo menos 10 caracteres' })
  synopsis: string;

  @ValidateNested() @Type(() => DimensionsDto)
  dimensions: DimensionsDto;

  @IsInt({ message: 'Informe o grupo de precificação' })
  pricingGroupId: number;

  @IsString() @Matches(/^\d{8,14}$/, { message: 'Código de barras deve ter de 8 a 14 dígitos' })
  barcode: string;
}

// RF0014 - alteração dos dados; o valor de venda só muda dentro da margem do grupo ou com autorização (RN0014)
export class UpdateBookDto extends PartialType(CreateBookDto) {
  @IsOptional() @IsNumber({}, { message: 'Valor de venda deve ser um número' }) @IsPositive({ message: 'Valor de venda deve ser maior que zero' })
  price?: number;

  // Volta a usar o valor calculado pelo grupo de precificação
  @IsOptional() @IsBoolean()
  useCalculatedPrice?: boolean;

  // RN0014 - autorização do gerente de vendas para um valor abaixo da margem
  @IsOptional() @IsString() @MaxLength(100)
  managerName?: string;

  @IsOptional() @IsString() @MaxLength(100)
  managerCode?: string;
}

// RN0015/RN0017 - inativação e ativação manuais exigem categoria e justificativa
export class BookStatusDto {
  @IsInt({ message: 'Informe a categoria' })
  categoryId: number;

  @IsString() @MinLength(5, { message: 'A justificativa deve ter pelo menos 5 caracteres' }) @MaxLength(500)
  justification: string;
}

// RF0015 - consulta por qualquer campo de identificação do livro, isolado ou combinado
export class AdminBooksQueryDto {
  @IsOptional() @IsString() id?: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() author?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() publisher?: string;
  @IsOptional() @IsString() year?: string;
  @IsOptional() @IsString() edition?: string;
  @IsOptional() @IsString() isbn?: string;
  @IsOptional() @IsString() barcode?: string;
  @IsOptional() @IsString() pricingGroup?: string;
  @IsOptional() @IsIn(['ACTIVE', 'INACTIVE', 'ALL']) status?: 'ACTIVE' | 'INACTIVE' | 'ALL';
}
