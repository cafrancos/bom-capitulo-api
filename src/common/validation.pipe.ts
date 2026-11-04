import { ValidationPipe } from '@nestjs/common';

// Validação global dos DTOs; usada pelo main.ts e pelos testes e2e
export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  });
}
