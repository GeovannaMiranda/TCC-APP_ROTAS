export interface PasswordReset {
  codeHash: string;
  expiresAt: string;
  attempts: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  passwordReset?: PasswordReset;
  vehicle?: string;
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<User, 'passwordHash' | 'passwordReset'>;

export const toPublicUser = ({ passwordHash: _hidden, passwordReset: _reset, ...user }: User): PublicUser => user;
