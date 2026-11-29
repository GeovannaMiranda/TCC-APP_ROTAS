import multer from 'multer';
import { env } from '../../config/env';

export const routeFileUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.uploadLimitBytes },
});
