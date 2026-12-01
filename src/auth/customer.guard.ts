import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { TokenService } from './token.service';

// Libera a rota somente para o próprio cliente logado (perfil cliente).
// Sem token (ou token inválido): 401. Outro perfil ou outro cliente: 403.
@Injectable()
export class CustomerGuard implements CanActivate {

  constructor(private readonly tokenService: TokenService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const [scheme, token] = (request.headers.authorization ?? '').split(' ');
    const payload = scheme === 'Bearer' && token ? this.tokenService.verify(token) : null;

    if (!payload) {
      throw new UnauthorizedException('Faça login como cliente para acessar');
    }
    if (payload.role !== 'CUSTOMER' || payload.sub !== String(request.params.customerId)) {
      throw new ForbiddenException('Acesso permitido somente ao próprio cliente');
    }
    return true;
  }

}
