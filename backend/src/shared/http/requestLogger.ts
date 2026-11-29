import type { RequestHandler } from 'express';

export const requestLogger: RequestHandler = (req, res, next) => {
  const startedAt = Date.now();
  const size = req.headers['content-length'];
  console.log(`→ ${req.method} ${req.originalUrl}${size ? ` (${Math.round(Number(size) / 1024)} KB)` : ''}`);
  res.on('finish', () => {
    console.log(`← ${req.method} ${req.originalUrl} ${res.statusCode} em ${Date.now() - startedAt} ms`);
  });
  next();
};
