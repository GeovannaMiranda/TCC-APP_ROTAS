import path from 'node:path';
import { env } from './config/env';
import { AuthController } from './modules/auth/AuthController';
import { AuthService } from './modules/auth/AuthService';
import { ConsoleMailer, SmtpMailer, type Mailer } from './modules/auth/providers/Mailer';
import { BcryptPasswordHasher } from './modules/auth/providers/PasswordHasher';
import { JwtTokenProvider } from './modules/auth/providers/TokenProvider';
import { FallbackRoutingProvider } from './modules/routing/providers/FallbackRoutingProvider';
import { HaversineEstimator } from './modules/routing/providers/HaversineEstimator';
import { HaversineProvider } from './modules/routing/providers/HaversineProvider';
import { OsrmClient } from './modules/routing/providers/OsrmClient';
import type { RoutingProvider } from './modules/routing/providers/RoutingProvider';
import { RouteOptimizer } from './modules/routing/RouteOptimizer';
import { RoutePlanner } from './modules/routing/RoutePlanner';
import { NearestNeighborConstructor } from './modules/routing/strategies/NearestNeighborConstructor';
import { TwoOptImprover } from './modules/routing/strategies/TwoOptImprover';
import type { DeliveryRoute } from './modules/routes/domain/DeliveryRoute';
import { RouteFileParser } from './modules/routes/import/RouteFileParser';
import { StopGrouper } from './modules/routes/import/StopGrouper';
import { RouteController } from './modules/routes/RouteController';
import { DriverLocationStore } from './modules/tracking/DriverLocationStore';
import { TrackingController } from './modules/tracking/TrackingController';
import { TrackingService } from './modules/tracking/TrackingService';
import { JsonRouteRepository } from './modules/routes/RouteRepository';
import { RouteService } from './modules/routes/RouteService';
import type { User } from './modules/users/User';
import { UserController } from './modules/users/UserController';
import { JsonUserRepository } from './modules/users/UserRepository';
import { UserService } from './modules/users/UserService';
import { createAuthMiddleware } from './shared/http/authenticate';
import { JsonCollection } from './shared/persistence/JsonCollection';

export function buildRoutingToolkit(): { routing: RoutingProvider; optimizer: RouteOptimizer } {
  const estimator = new HaversineEstimator();
  return {
    routing: new FallbackRoutingProvider(
      new OsrmClient(env.osrmUrl, env.osrmProfile, estimator),
      new HaversineProvider(estimator),
    ),
    optimizer: new RouteOptimizer(new NearestNeighborConstructor(), [new TwoOptImprover()]),
  };
}

function buildMailer(): Mailer {
  if (!env.smtp.host) {
    console.warn('[mail] SMTP_HOST não configurado: e-mails serão exibidos apenas no terminal.');
    return new ConsoleMailer();
  }
  return new SmtpMailer(env.smtp);
}

export function buildContainer() {
  const dataFile = (name: string) => path.resolve(env.dataDir, name);
  const users = new JsonUserRepository(new JsonCollection<User>(dataFile('users.json')));
  const routes = new JsonRouteRepository(new JsonCollection<DeliveryRoute>(dataFile('routes.json')));

  const hasher = new BcryptPasswordHasher();
  const tokens = new JwtTokenProvider(env.jwtSecret, env.jwtExpiresIn);
  const userService = new UserService(users, hasher);

  const { routing, optimizer } = buildRoutingToolkit();
  const planner = new RoutePlanner(routing, optimizer);
  const driverLocations = new DriverLocationStore();

  return {
    authenticate: createAuthMiddleware(tokens),
    authController: new AuthController(new AuthService(users, userService, hasher, tokens, buildMailer())),
    userController: new UserController(userService),
    routeController: new RouteController(
      new RouteService(routes, new RouteFileParser(), new StopGrouper(), planner, driverLocations),
    ),
    trackingController: new TrackingController(new TrackingService(routes, driverLocations)),
  };
}

export type Container = ReturnType<typeof buildContainer>;
