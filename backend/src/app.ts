import cors from 'cors';
import express, { Router } from 'express';
import type { Container } from './container';
import { errorHandler, notFoundHandler } from './shared/http/errorHandler';
import { requestLogger } from './shared/http/requestLogger';
import { routeFileUpload } from './shared/http/upload';

export function createApp({ authenticate, authController, userController, routeController, trackingController }: Container) {
  const app = express();
  app.use(requestLogger);
  app.use(cors());
  app.use(express.json({ limit: '8mb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const auth = Router();
  auth.post('/register', authController.register);
  auth.post('/login', authController.login);
  auth.post('/forgot-password', authController.forgotPassword);
  auth.post('/reset-password', authController.resetPassword);

  const users = Router().use(authenticate);
  users.get('/me', userController.me);
  users.put('/me', userController.update);

  const routes = Router().use(authenticate);
  routes.post('/import', routeFileUpload.single('file'), routeController.import);
  routes.get('/', routeController.list);
  routes.get('/:id', routeController.show);
  routes.patch('/:id/stops/:stopId', routeController.updateStop);
  routes.post('/:id/stops/:stopId/tracking', routeController.startTracking);
  routes.put('/:id/location', routeController.reportLocation);
  routes.post('/:id/reoptimize', routeController.reoptimize);
  routes.post('/:id/finish', routeController.finish);

  const track = Router();
  track.get('/:token', trackingController.page);
  track.get('/:token/status', trackingController.status);
  track.post('/:token/response', trackingController.respond);

  app.use('/auth', auth);
  app.use('/track', track);
  app.use('/users', users);
  app.use('/routes', routes);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
