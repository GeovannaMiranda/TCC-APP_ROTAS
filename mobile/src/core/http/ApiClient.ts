import { ApiError } from './ApiError';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

interface RequestOptions {
  method: Method;
  json?: unknown;
}

export class ApiClient {
  private token: string | null = null;
  private onUnauthorized?: () => void;

  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number,
  ) {}

  setToken(token: string | null): void {
    this.token = token;
  }

  setUnauthorizedHandler(handler: () => void): void {
    this.onUnauthorized = handler;
  }

  get<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'GET' });
  }

  post<T>(path: string, json?: unknown): Promise<T> {
    return this.request<T>(path, { method: 'POST', json });
  }

  put<T>(path: string, json: unknown): Promise<T> {
    return this.request<T>(path, { method: 'PUT', json });
  }

  patch<T>(path: string, json: unknown): Promise<T> {
    return this.request<T>(path, { method: 'PATCH', json });
  }

  private async request<T>(path: string, { method, json }: RequestOptions): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (this.token) headers.Authorization = `Bearer ${this.token}`;
    if (json !== undefined) headers['Content-Type'] = 'application/json';

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: json !== undefined ? JSON.stringify(json) : undefined,
        signal: controller.signal,
      });
    } catch (error) {
      throw this.toConnectionError(error, controller.signal.aborted);
    } finally {
      clearTimeout(timer);
    }

    const body = await response.json().catch(() => null);
    if (response.ok) return body as T;

    if (response.status === 401) this.onUnauthorized?.();
    throw new ApiError(body?.message ?? `Erro ${response.status} ao falar com o servidor.`, response.status, body?.details);
  }

  private toConnectionError(error: unknown, timedOut: boolean): ApiError {
    if (timedOut) {
      const seconds = Math.round(this.timeoutMs / 1000);
      return new ApiError(`O servidor não respondeu em ${seconds} s. Veja o terminal do backend e tente de novo.`, 0);
    }
    const detail = error instanceof Error ? error.message : String(error);
    return new ApiError(`Sem conexão com o servidor (${this.baseUrl}). Detalhe: ${detail}`, 0);
  }
}
