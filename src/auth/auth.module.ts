import { Global, Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { AdminGuard } from './admin.guard';
import { AdminAuthController } from './admin-auth.controller';

// Login do administrador e controle de acesso por perfil (usado pela análise de vendas)
@Global()
@Module({
  controllers: [AdminAuthController],
  providers: [TokenService, AdminGuard],
  exports: [TokenService, AdminGuard],
})
export class AuthModule {}
