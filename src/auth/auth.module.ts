import { Global, Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { AdminGuard } from './admin.guard';
import { CustomerGuard } from './customer.guard';
import { AdminAuthController } from './admin-auth.controller';

// Login do administrador e controle de acesso por perfil (análise de vendas e chatbot)
@Global()
@Module({
  controllers: [AdminAuthController],
  providers: [TokenService, AdminGuard, CustomerGuard],
  exports: [TokenService, AdminGuard, CustomerGuard],
})
export class AuthModule {}
