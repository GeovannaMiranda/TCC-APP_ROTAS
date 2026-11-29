import { AppError } from '../../shared/errors/AppError';
import type { GeoPoint } from '../../shared/geo';
import { nowIso } from '../../shared/utils/id';
import {
  isStopFinished,
  type CustomerResponse,
  type DeliveryRoute,
  type Stop,
  type StopStatus,
} from '../routes/domain/DeliveryRoute';
import type { RouteRepository } from '../routes/RouteRepository';
import type { DriverLocation, DriverLocationStore } from './DriverLocationStore';
import type { CustomerResponseInput } from './tracking.schemas';

const DRIVER_LOCATION_MAX_AGE_MS = 10 * 60_000;

export interface TrackingStatus {
  recipientFirstName?: string;
  address: string;
  status: StopStatus;
  routeActive: boolean;
  destination: GeoPoint;
  driver: DriverLocation | null;
  stopsBefore: number;
  canRespond: boolean;
  response?: CustomerResponse;
}

export class TrackingService {
  constructor(
    private readonly routes: RouteRepository,
    private readonly driverLocations: DriverLocationStore,
  ) {}

  async getStatus(token: string): Promise<TrackingStatus> {
    const { route, stop } = await this.find(token);
    return this.toStatus(route, stop);
  }

  async respond(token: string, input: CustomerResponseInput): Promise<TrackingStatus> {
    const { route, stop } = await this.find(token);
    if (!this.canRespond(route, stop)) throw AppError.unprocessable('Esta entrega já foi encerrada.');

    const timestamp = nowIso();
    stop.customerResponse = {
      type: input.type,
      neighbor: input.type === 'leave_with_neighbor' ? input.neighbor : undefined,
      respondedAt: timestamp,
    };
    stop.updatedAt = timestamp;
    route.updatedAt = timestamp;
    await this.routes.save(route);
    return this.toStatus(route, stop);
  }

  private toStatus(route: DeliveryRoute, stop: Stop): TrackingStatus {
    const routeActive = route.status === 'active';
    const driver = routeActive && stop.status === 'on_the_way' ? this.driverLocations.get(route.id) : undefined;
    const fresh = driver && Date.now() - new Date(driver.updatedAt).getTime() < DRIVER_LOCATION_MAX_AGE_MS;

    return {
      recipientFirstName: stop.recipientName?.split(' ')[0],
      address: stop.address,
      status: stop.status,
      routeActive,
      destination: stop.location,
      driver: fresh ? driver : null,
      stopsBefore: route.stops.filter((item) => item.optimizedOrder < stop.optimizedOrder && !isStopFinished(item))
        .length,
      canRespond: this.canRespond(route, stop),
      response: stop.customerResponse,
    };
  }

  private canRespond(route: DeliveryRoute, stop: Stop): boolean {
    return route.status === 'active' && !isStopFinished(stop);
  }

  private async find(token: string): Promise<{ route: DeliveryRoute; stop: Stop }> {
    const route = await this.routes.findByTrackingToken(token);
    const stop = route?.stops.find((item) => item.trackingToken === token);
    if (!route || !stop) throw AppError.notFound('Entrega');
    return { route, stop };
  }
}
