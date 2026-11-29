import type { ErrorRequestHandler, RequestHandler } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { AppError } from '../errors/AppError';

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ message: 'Recurso não encontrado.' });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(422).json({
      message: error.issues[0]?.message ?? 'Dados inválidos.',
      issues: error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
    });
    return;
  }
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message, details: error.details });
    return;
  }
  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE' ? 'O arquivo excede o limite de 5 MB.' : error.message;
    res.status(400).json({ message });
    return;
  }
  const status = (error as { status?: number }).status;
  if (status === 413) {
    res.status(413).json({ message: 'O arquivo excede o limite de 5 MB.' });
    return;
  }
  if (status && status >= 400 && status < 500) {
    res.status(status).json({ message: 'Requisição inválida.' });
    return;
  }
  console.error('[erro não tratado]', error);
  res.status(500).json({ message: 'Erro interno do servidor.' });
};
