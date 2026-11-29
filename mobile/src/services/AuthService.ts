import type { ApiClient } from '@/core/http/ApiClient';
import type { Session, User, UserPayload } from '@/types/domain';

export class AuthService {
  constructor(private readonly api: ApiClient) {}

  login(email: string, password: string): Promise<Session> {
    return this.api.post<Session>('/auth/login', { email, password });
  }

  register(payload: UserPayload): Promise<Session> {
    return this.api.post<Session>('/auth/register', payload);
  }

  requestPasswordReset(email: string): Promise<void> {
    return this.api.post<void>('/auth/forgot-password', { email });
  }

  resetPassword(email: string, code: string, password: string): Promise<void> {
    return this.api.post<void>('/auth/reset-password', { email, code, password });
  }

  me(): Promise<User> {
    return this.api.get<User>('/users/me');
  }

  updateProfile(payload: Partial<UserPayload>): Promise<User> {
    return this.api.put<User>('/users/me', payload);
  }
}
