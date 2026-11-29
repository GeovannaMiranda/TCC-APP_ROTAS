import jwt, { type SignOptions } from 'jsonwebtoken';
import { AppError } from '../../../shared/errors/AppError';

export interface TokenPayload {
  sub: string;
}

export interface TokenProvider {
  sign(payload: TokenPayload): string;
  verify(token: string): TokenPayload;
}

export class JwtTokenProvider implements TokenProvider {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: string,
  ) {}

  sign(payload: TokenPayload): string {
    return jwt.sign(payload, this.secret, { expiresIn: this.expiresIn as SignOptions['expiresIn'] });
  }

  verify(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.secret);
      if (typeof decoded === 'string' || typeof decoded.sub !== 'string') throw new Error('payload inválido');
      return { sub: decoded.sub };
    } catch {
      throw AppError.unauthorized();
    }
  }
}
