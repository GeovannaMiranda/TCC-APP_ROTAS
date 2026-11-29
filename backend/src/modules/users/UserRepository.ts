import type { JsonCollection } from '../../shared/persistence/JsonCollection';
import type { User } from './User';

export interface UserRepository {
  findById(id: string): Promise<User | undefined>;
  findByEmail(email: string): Promise<User | undefined>;
  save(user: User): Promise<User>;
}

export class JsonUserRepository implements UserRepository {
  constructor(private readonly collection: JsonCollection<User>) {}

  findById(id: string): Promise<User | undefined> {
    return this.collection.findById(id);
  }

  findByEmail(email: string): Promise<User | undefined> {
    return this.collection.findOne((user) => user.email === email.toLowerCase());
  }

  save(user: User): Promise<User> {
    return this.collection.save(user);
  }
}
