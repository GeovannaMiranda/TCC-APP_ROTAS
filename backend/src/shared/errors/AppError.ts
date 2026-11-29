export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 400,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }

  static notFound(entity: string): AppError {
    return new AppError(`${entity} não encontrado(a).`, 404);
  }

  static unauthorized(message = 'Sessão inválida. Faça login novamente.'): AppError {
    return new AppError(message, 401);
  }

  static unprocessable(message: string, details?: unknown): AppError {
    return new AppError(message, 422, details);
  }
}
