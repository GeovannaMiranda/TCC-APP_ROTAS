import { createApp } from './app';
import { env } from './config/env';
import { buildContainer } from './container';

createApp(buildContainer()).listen(env.port, '0.0.0.0', () => {
  console.log(`Routes API rodando em http://0.0.0.0:${env.port}`);
  console.log(`OSRM: ${env.osrmUrl} (perfil ${env.osrmProfile})`);
});
