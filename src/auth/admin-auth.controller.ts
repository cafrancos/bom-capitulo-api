import { Body, Controller, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'crypto';
import { TokenService } from './token.service';
import { AdminLoginDto } from './dto/admin-login.dto';

// Login do perfil administrador. Usuário e senha vêm do .env (ADMIN_USER / ADMIN_PASSWORD).
@Controller('admin')
export class AdminAuthController {

  constructor(
    private readonly config: ConfigService,
    private readonly tokenService: TokenService,
  ) {}

  @Post('login')
  @HttpCode(200)
  login(@Body() dto: AdminLoginDto) {
    const username = this.config.get<string>('ADMIN_USER') ?? 'admin';
    const password = this.config.get<string>('ADMIN_PASSWORD') ?? 'Admin@123';

    if (!sameText(dto.username, username) || !sameText(dto.password, password)) {
      throw new UnauthorizedException('Usuário ou senha de administrador incorretos');
    }
    return { role: 'ADMIN', name: 'Administrador', token: this.tokenService.sign('ADMIN', 'admin') };
  }

}

// Comparação em tempo constante (não revela por tempo de resposta quantos caracteres acertaram)
function sameText(received: string, expected: string): boolean {
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
