import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AdminGuard } from './admin.guard';
import { TokenService } from './token.service';

describe('AdminGuard (acesso somente do perfil administrador)', () => {
  const tokenService = new TokenService({ get: () => 'segredo-de-teste' } as unknown as ConfigService);
  const guard = new AdminGuard(tokenService);

  function requestWith(authorization?: string): ExecutionContext {
    return {
      switchToHttp: () => ({ getRequest: () => ({ headers: authorization ? { authorization } : {} }) }),
    } as unknown as ExecutionContext;
  }

  it('libera o administrador', () => {
    expect(guard.canActivate(requestWith(`Bearer ${tokenService.sign('ADMIN', 'admin')}`))).toBe(true);
  });

  it('nega o perfil cliente com 403', () => {
    expect(() => guard.canActivate(requestWith(`Bearer ${tokenService.sign('CUSTOMER', 12)}`)))
      .toThrow(ForbiddenException);
  });

  it('exige login (401) quando não há token', () => {
    expect(() => guard.canActivate(requestWith())).toThrow(UnauthorizedException);
  });

  it('exige login (401) quando o token é inválido', () => {
    expect(() => guard.canActivate(requestWith('Bearer token-falso'))).toThrow(UnauthorizedException);
  });
});
