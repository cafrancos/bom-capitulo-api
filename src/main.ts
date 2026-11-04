import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { createValidationPipe } from './common/validation.pipe';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    // Authorization: token do administrador nas rotas restritas (análise de vendas)
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(createValidationPipe());

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
