import { promises as fs } from 'node:fs';
import path from 'node:path';

export interface Identifiable {
  id: string;
}

export class JsonCollection<T extends Identifiable> {
  private readonly items = new Map<string, T>();
  private loading?: Promise<void>;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(private readonly filePath: string) {}

  async findAll(predicate: (item: T) => boolean = () => true): Promise<T[]> {
    await this.ensureLoaded();
    return [...this.items.values()].filter(predicate).map((item) => structuredClone(item));
  }

  async findOne(predicate: (item: T) => boolean): Promise<T | undefined> {
    const [first] = await this.findAll(predicate);
    return first;
  }

  async findById(id: string): Promise<T | undefined> {
    await this.ensureLoaded();
    const item = this.items.get(id);
    return item ? structuredClone(item) : undefined;
  }

  async save(item: T): Promise<T> {
    await this.ensureLoaded();
    this.items.set(item.id, structuredClone(item));
    await this.persist();
    return item;
  }

  private ensureLoaded(): Promise<void> {
    this.loading ??= this.load();
    return this.loading;
  }

  private async load(): Promise<void> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      (JSON.parse(raw) as T[]).forEach((item) => this.items.set(item.id, item));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }

  private persist(): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      const tempFile = `${this.filePath}.tmp`;
      await fs.writeFile(tempFile, JSON.stringify([...this.items.values()], null, 2));
      await fs.rename(tempFile, this.filePath);
    });
    return this.writeQueue;
  }
}
