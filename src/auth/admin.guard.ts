import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { TokenService } from './token.service';

// Libera a rota somente para o perfil administrador.
// Sem token (ou token inválido): 401. Token de outro perfil, como cliente: 403.
@Injectable()
export class AdminGuard implements CanActivate {

  constructor(private readonly tokenService: TokenService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const [scheme, token] = (request.headers.authorization ?? '').split(' ');
    const payload = scheme === 'Bearer' && token ? this.tokenService.verify(token) : null;

    if (!payload) {
      throw new UnauthorizedException('Faça login como administrador para acessar');
    }
    if (payload.role !== 'ADMIN') {
      throw new ForbiddenException('Acesso permitido somente ao administrador');
    }
    return true;
  }

}
