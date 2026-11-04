import { Transform } from 'class-transformer';
import { ArrayMinSize, IsArray, IsString, Matches } from 'class-validator';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// RF0055 - filtros da consulta: período (data de início e de fim) e categorias a comparar.
// Ex.: ?start=2026-01-01&end=2026-06-30&categories=Ficção,Suspense
export class SalesHistoryQueryDto {
  @Matches(ISO_DATE, { message: 'Informe a data de início no formato AAAA-MM-DD' })
  start: string;

  @Matches(ISO_DATE, { message: 'Informe a data de fim no formato AAAA-MM-DD' })
  end: string;

  @Transform(({ value }) => (typeof value === 'string'
    ? value.split(',').map(category => category.trim()).filter(Boolean)
    : value))
  @IsArray({ message: 'Selecione ao menos uma categoria' })
  @ArrayMinSize(1, { message: 'Selecione ao menos uma categoria' })
  @IsString({ each: true, message: 'Categoria inválida' })
  categories: string[];
}
