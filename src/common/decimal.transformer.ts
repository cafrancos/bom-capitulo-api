import { ValueTransformer } from 'typeorm';

// O driver do Postgres devolve colunas decimal como string; converte para number.
export const decimalTransformer: ValueTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | null) => (value === null || value === undefined ? value : Number(value)),
};
