import { ConfigService } from '@nestjs/config';
import { TokenService } from './token.service';

describe('TokenService', () => {
  const service = new TokenService({ get: () => 'segredo-de-teste' } as unknown as ConfigService);

  afterEach(() => jest.restoreAllMocks());

  it('gera um token que é validado com o mesmo perfil e usuário', () => {
    const token = service.sign('ADMIN', 'admin');

    expect(token.split('.')).toHaveLength(2);
    expect(service.verify(token)).toMatchObject({ role: 'ADMIN', sub: 'admin' });
  });

  it('recusa token com os dados alterados (ex.: trocar CUSTOMER por ADMIN)', () => {
    const [, signature] = service.sign('CUSTOMER', 12).split('.');
    const forged = Buffer.from(JSON.stringify({ role: 'ADMIN', sub: '12', exp: 9999999999 })).toString('base64url');

    expect(service.verify(`${forged}.${signature}`)).toBeNull();
  });

  it('recusa token assinado com outro segredo', () => {
    const other = new TokenService({ get: () => 'outro-segredo' } as unknown as ConfigService);

    expect(service.verify(other.sign('ADMIN', 'admin'))).toBeNull();
  });

  it('recusa token vencido (validade de 8 horas)', () => {
    const token = service.sign('ADMIN', 'admin');
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 9 * 60 * 60 * 1000);

    expect(service.verify(token)).toBeNull();
  });

  it('recusa texto que não é um token', () => {
    expect(service.verify('qualquer-coisa')).toBeNull();
  });
});
