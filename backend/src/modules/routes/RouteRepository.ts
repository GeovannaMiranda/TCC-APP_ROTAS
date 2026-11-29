import type { JsonCollection } from '../../shared/persistence/JsonCollection';
import type { DeliveryRoute, RouteStatus } from './domain/DeliveryRoute';

export interface RouteRepository {
  findById(id: string): Promise<DeliveryRoute | undefined>;
  findByUser(userId: string, status?: RouteStatus): Promise<DeliveryRoute[]>;
  findByTrackingToken(token: string): Promise<DeliveryRoute | undefined>;
  save(route: DeliveryRoute): Promise<DeliveryRoute>;
}

export class JsonRouteRepository implements RouteRepository {
  constructor(private readonly collection: JsonCollection<DeliveryRoute>) {}

  findById(id: string): Promise<DeliveryRoute | undefined> {
    return this.collection.findById(id);
  }

  async findByUser(userId: string, status?: RouteStatus): Promise<DeliveryRoute[]> {
    const routes = await this.collection.findAll(
      (route) => route.userId === userId && (!status || route.status === status),
    );
    return routes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  findByTrackingToken(token: string): Promise<DeliveryRoute | undefined> {
    return this.collection.findOne((route) => route.stops.some((stop) => stop.trackingToken === token));
  }

  save(route: DeliveryRoute): Promise<DeliveryRoute> {
    return this.collection.save(route);
  }
}
