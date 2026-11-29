import type { Request, RequestHandler } from 'express';
import { AppError } from '../errors/AppError';
import type { TokenProvider } from '../../modules/auth/providers/TokenProvider';

export const createAuthMiddleware =
  (tokens: TokenProvider): RequestHandler =>
  (req, _res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) throw AppError.unauthorized('Token não informado.');
    req.userId = tokens.verify(token).sub;
    next();
  };

export function requireUserId(req: Request): string {
  if (!req.userId) throw AppError.unauthorized();
  return req.userId;
}
