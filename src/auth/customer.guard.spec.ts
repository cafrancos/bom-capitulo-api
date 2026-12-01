import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CustomerGuard } from './customer.guard';
import { TokenService } from './token.service';

describe('CustomerGuard (acesso somente do próprio cliente)', () => {
  const tokenService = new TokenService({ get: () => 'segredo-de-teste' } as unknown as ConfigService);
  const guard = new CustomerGuard(tokenService);

  function requestWith(customerId: string, authorization?: string): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ params: { customerId }, headers: authorization ? { authorization } : {} }),
      }),
    } as unknown as ExecutionContext;
  }

  it('libera o cliente dono da rota', () => {
    expect(guard.canActivate(requestWith('12', `Bearer ${tokenService.sign('CUSTOMER', 12)}`))).toBe(true);
  });

  it('nega outro cliente com 403', () => {
    expect(() => guard.canActivate(requestWith('13', `Bearer ${tokenService.sign('CUSTOMER', 12)}`)))
      .toThrow(ForbiddenException);
  });

  it('nega o perfil administrador com 403', () => {
    expect(() => guard.canActivate(requestWith('12', `Bearer ${tokenService.sign('ADMIN', 'admin')}`)))
      .toThrow(ForbiddenException);
  });

  it('exige login (401) quando não há token', () => {
    expect(() => guard.canActivate(requestWith('12'))).toThrow(UnauthorizedException);
  });
});
