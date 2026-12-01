// Exporta os scripts do banco para a entrega (pasta database/):
//   01-criacao.sql  estrutura das tabelas, índices e chaves (sem dados)
//   02-carga.sql    dados usados na apresentação: livros, clientes, cupons, pedidos, trocas, chat e treinos
// Logs de transação, carrinhos e notificações são dados de execução e ficam de fora da carga.
// Uso: npm run db:exportar   (usa o banco do .env; requer o pg_dump do PostgreSQL)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

process.loadEnvFile(new URL('../.env', import.meta.url));

/** Localiza o pg_dump: variável PG_BIN, instalação padrão no Windows ou PATH. */
function pgDump() {
  if (process.env.PG_BIN) return join(process.env.PG_BIN, 'pg_dump');
  const windowsBase = 'C:/Program Files/PostgreSQL';
  if (existsSync(windowsBase)) {
    const version = readdirSync(windowsBase).sort((a, b) => Number(b) - Number(a))[0];
    if (version) return join(windowsBase, version, 'bin', 'pg_dump.exe');
  }
  return 'pg_dump';
}

const outDir = new URL('../database/', import.meta.url);
mkdirSync(outDir, { recursive: true });

const connection = ['-h', process.env.DB_HOST, '-p', process.env.DB_PORT, '-U', process.env.DB_USER, '-d', process.env.DB_NAME];
const common = ['--no-owner', '--no-privileges', '--encoding=UTF8'];
const env = { ...process.env, PGPASSWORD: process.env.DB_PASS };
const runtimeTables = ['transaction_logs', 'cart_items', 'notifications'];

execFileSync(pgDump(), [...connection, ...common, '--schema-only', '-f', new URL('01-criacao.sql', outDir).pathname.replace(/^\/([A-Za-z]:)/, '$1')], { env, stdio: 'inherit' });
execFileSync(pgDump(), [
  ...connection, ...common, '--data-only', '--inserts', '--disable-triggers',
  ...runtimeTables.flatMap(table => ['--exclude-table-data', table]),
  '-f', new URL('02-carga.sql', outDir).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
], { env, stdio: 'inherit' });

console.log('Scripts gerados em database/01-criacao.sql e database/02-carga.sql');
