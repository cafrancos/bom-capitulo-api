// RNF0013 - script de implantação do catálogo: tabelas de domínio (grupos de precificação, categorias, autores,
// editoras, fornecedores, categorias de ativação e inativação) e os livros iniciais com as entradas de estoque.
// Uso: npm run seed:livros   (usa o banco do .env; pode ser executado de novo, só insere o que falta)
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module';
import { BookSeedService } from './book/book-seed.service';

// O script só grava os dados: as rotinas de segundo plano da API ficam desligadas
process.env.PAYMENT_VALIDATION_AUTO = 'false';
process.env.CHATBOT_TRAINING_AUTO = 'false';
process.env.BOOK_AUTO_INACTIVATION = 'false';

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  try {
    // A implantação também roda ao iniciar a aplicação; esta chamada confirma que não falta nada
    const summary = await app.get(BookSeedService).run();
    const dataSource = app.get(DataSource);
    const count = async (table: string) => Number((await dataSource.query(`SELECT COUNT(*) AS total FROM ${table}`))[0].total);
    console.log('Catálogo implantado.');
    console.log(`  Nesta execução: ${JSON.stringify(summary)}`);
    console.log(`  No banco: ${await count('books')} livros, ${await count('categories')} categorias, ${await count('authors')} autores, ` +
      `${await count('publishers')} editoras, ${await count('pricing_groups')} grupos de precificação, ` +
      `${await count('suppliers')} fornecedores, ${await count('book_status_categories')} categorias de ativação/inativação, ` +
      `${await count('stock_entries')} entradas de estoque.`);
  } finally {
    await app.close();
  }
}

main().catch(error => {
  console.error('Não foi possível implantar o catálogo:', error.message);
  process.exitCode = 1;
});
