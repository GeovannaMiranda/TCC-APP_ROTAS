import type { Request, Response } from 'express';
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from '../users/user.schemas';
import type { AuthService } from './AuthService';

export class AuthController {
  constructor(private readonly service: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.service.register(registerSchema.parse(req.body)));
  };

  login = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.service.login(loginSchema.parse(req.body)));
  };

  forgotPassword = async (req: Request, res: Response): Promise<void> => {
    await this.service.requestPasswordReset(forgotPasswordSchema.parse(req.body));
    res.status(204).end();
  };

  resetPassword = async (req: Request, res: Response): Promise<void> => {
    await this.service.resetPassword(resetPasswordSchema.parse(req.body));
    res.status(204).end();
  };
}
