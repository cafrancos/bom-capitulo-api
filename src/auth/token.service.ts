import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';

export type UserRole = 'ADMIN' | 'CUSTOMER';

export interface TokenPayload {
  role: UserRole;
  sub: string;   // quem é: "admin" ou o id do cliente
  exp: number;   // expiração (segundos desde 1970)
}

// Validade do token após o login
const TOKEN_TTL_SECONDS = 8 * 60 * 60;

// Token assinado com HMAC-SHA256: "<dados em base64url>.<assinatura>".
// Quem não conhece o segredo (AUTH_SECRET) não consegue criar nem alterar um token válido.
@Injectable()
export class TokenService {

  constructor(private readonly config: ConfigService) {}

  sign(role: UserRole, sub: string | number): string {
    const payload: TokenPayload = { role, sub: String(sub), exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS };
    const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return `${data}.${this.signature(data)}`;
  }

  // Devolve os dados do token, ou null se for inválido, adulterado ou vencido
  verify(token: string): TokenPayload | null {
    const [data, signature] = token.split('.');
    if (!data || !signature) return null;

    const expected = Buffer.from(this.signature(data));
    const received = Buffer.from(signature);
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;

    try {
      const payload = JSON.parse(Buffer.from(data, 'base64url').toString()) as TokenPayload;
      return payload.exp > Math.floor(Date.now() / 1000) ? payload : null;
    } catch {
      return null;
    }
  }

  private signature(data: string): string {
    const secret = this.config.get<string>('AUTH_SECRET') ?? 'bom-capitulo-segredo-de-desenvolvimento';
    return createHmac('sha256', secret).update(data).digest('base64url');
  }

}
