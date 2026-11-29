import * as SecureStore from 'expo-secure-store';
import type { Session } from '@/types/domain';

export class SessionStorage {
  private static readonly KEY = 'routes.session';

  async save(session: Session): Promise<void> {
    await SecureStore.setItemAsync(SessionStorage.KEY, JSON.stringify(session));
  }

  async load(): Promise<Session | null> {
    const raw = await SecureStore.getItemAsync(SessionStorage.KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  }

  async clear(): Promise<void> {
    await SecureStore.deleteItemAsync(SessionStorage.KEY);
  }
}
