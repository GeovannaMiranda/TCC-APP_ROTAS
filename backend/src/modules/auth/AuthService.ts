import { randomInt } from 'node:crypto';
import { AppError } from '../../shared/errors/AppError';
import { newId, nowIso } from '../../shared/utils/id';
import { toPublicUser, type PublicUser, type User } from '../users/User';
import type { UserRepository } from '../users/UserRepository';
import type { UserService } from '../users/UserService';
import type { ForgotPasswordInput, LoginInput, RegisterInput, ResetPasswordInput } from '../users/user.schemas';
import type { Mailer } from './providers/Mailer';
import type { PasswordHasher } from './providers/PasswordHasher';
import type { TokenProvider } from './providers/TokenProvider';

export interface Session {
  token: string;
  user: PublicUser;
}

const RESET_CODE_TTL_MINUTES = 15;
const RESET_MAX_ATTEMPTS = 5;
const INVALID_RESET_CODE = 'Código inválido ou expirado. Solicite um novo código.';

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly userService: UserService,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenProvider,
    private readonly mailer: Mailer,
  ) {}

  async register({ password, ...profile }: RegisterInput): Promise<Session> {
    await this.userService.assertEmailAvailable(profile.email);
    const timestamp = nowIso();
    const user: User = {
      id: newId(),
      ...profile,
      passwordHash: await this.hasher.hash(password),
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    return this.createSession(await this.users.save(user));
  }

  async login({ email, password }: LoginInput): Promise<Session> {
    const user = await this.users.findByEmail(email);
    const valid = user ? await this.hasher.compare(password, user.passwordHash) : false;
    if (!user || !valid) throw AppError.unauthorized('E-mail ou senha incorretos.');
    return this.createSession(user);
  }

  async requestPasswordReset({ email }: ForgotPasswordInput): Promise<void> {
    const user = await this.users.findByEmail(email);
    if (!user) return;

    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    await this.users.save({
      ...user,
      passwordReset: {
        codeHash: await this.hasher.hash(code),
        expiresAt: new Date(Date.now() + RESET_CODE_TTL_MINUTES * 60_000).toISOString(),
        attempts: 0,
      },
      updatedAt: nowIso(),
    });
    await this.mailer.send({
      to: user.email,
      subject: 'Routes - código para redefinir a senha',
      text: `Seu código é ${code}. Ele expira em ${RESET_CODE_TTL_MINUTES} minutos.`,
    });
  }

  async resetPassword({ email, code, password }: ResetPasswordInput): Promise<void> {
    const user = await this.users.findByEmail(email);
    const reset = user?.passwordReset;
    if (!user || !reset || new Date(reset.expiresAt).getTime() < Date.now() || reset.attempts >= RESET_MAX_ATTEMPTS) {
      throw new AppError(INVALID_RESET_CODE, 400);
    }

    if (!(await this.hasher.compare(code, reset.codeHash))) {
      await this.users.save({ ...user, passwordReset: { ...reset, attempts: reset.attempts + 1 } });
      throw new AppError(INVALID_RESET_CODE, 400);
    }

    const { passwordReset: _used, ...rest } = user;
    await this.users.save({ ...rest, passwordHash: await this.hasher.hash(password), updatedAt: nowIso() });
  }

  private createSession(user: User): Session {
    return { token: this.tokens.sign({ sub: user.id }), user: toPublicUser(user) };
  }
}
