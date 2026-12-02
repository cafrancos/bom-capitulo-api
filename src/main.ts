import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { createValidationPipe } from './common/validation.pipe';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({
    // Endereço do front-end (FRONTEND_URL no .env para a publicação)
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    // PUT: alteração do cadastro de livros (RF0014)
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    // Authorization: token dos perfis administrador e cliente nas rotas restritas
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Sem ETag: toda consulta devolve os dados atuais (200), em vez de 304 com a cópia em cache do navegador
  app.set('etag', false);

  app.useGlobalPipes(createValidationPipe());

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
