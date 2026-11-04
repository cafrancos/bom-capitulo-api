import { setTypeParser, builtins } from 'pg-types';

// Fuso das datas no banco: as colunas "timestamp" (sem fuso, como createdAt) guardam o horário em UTC.
// A conexão é aberta com timezone=UTC, para o now() do banco gravar sempre em UTC,
// independentemente do fuso configurado no servidor do Postgres.
export const DATABASE_SESSION_OPTIONS = '-c timezone=UTC';

// Ao ler, o driver passa a entender essas datas como UTC (por padrão ele as leria como horário local)
setTypeParser(builtins.TIMESTAMP, (value: string) => new Date(`${value.replace(' ', 'T')}Z`));

// Fuso do negócio, usado para agrupar as vendas por dia e mês (RF0055)
export const BUSINESS_TIMEZONE = process.env.APP_TIMEZONE ?? 'America/Sao_Paulo';
