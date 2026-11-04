import { join } from 'path';
import { DataSource } from 'typeorm';
import { TEST_DB_NAME } from './e2e-env';

// Recria o banco de teste do zero; as tabelas são criadas pelo synchronize do AppModule
export default async function globalSetup() {
  process.loadEnvFile(join(__dirname, '..', '.env'));

  const admin = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT ?? '5432'),
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: 'postgres',
  });

  await admin.initialize();
  await admin.query(`DROP DATABASE IF EXISTS "${TEST_DB_NAME}" WITH (FORCE)`);
  await admin.query(`CREATE DATABASE "${TEST_DB_NAME}"`);
  await admin.destroy();

  process.env.DB_NAME = TEST_DB_NAME;
}
