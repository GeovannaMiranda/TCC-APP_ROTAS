import { AppError } from '../../shared/errors/AppError';
import { nowIso } from '../../shared/utils/id';
import type { PasswordHasher } from '../auth/providers/PasswordHasher';
import { toPublicUser, type PublicUser, type User } from './User';
import type { UserRepository } from './UserRepository';
import type { UpdateProfileInput } from './user.schemas';

export class UserService {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async getProfile(userId: string): Promise<PublicUser> {
    return toPublicUser(await this.require(userId));
  }

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<PublicUser> {
    const user = await this.require(userId);
    if (input.email && input.email !== user.email) await this.assertEmailAvailable(input.email);

    const { password, ...profile } = input;
    const updated: User = {
      ...user,
      ...profile,
      passwordHash: password ? await this.hasher.hash(password) : user.passwordHash,
      updatedAt: nowIso(),
    };
    return toPublicUser(await this.users.save(updated));
  }

  async assertEmailAvailable(email: string): Promise<void> {
    if (await this.users.findByEmail(email)) throw new AppError('Este e-mail já está cadastrado.', 409);
  }

  private async require(userId: string): Promise<User> {
    const user = await this.users.findById(userId);
    if (!user) throw AppError.notFound('Usuário');
    return user;
  }
}
