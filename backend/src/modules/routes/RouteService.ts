import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { AppError } from '../../shared/errors/AppError';
import type { GeoPoint } from '../../shared/geo';
import { newId, nowIso } from '../../shared/utils/id';
import type { OptimizationCriterion } from '../routing/DistanceMatrix';
import type { RoutePlanner } from '../routing/RoutePlanner';
import type { DriverLocationStore } from '../tracking/DriverLocationStore';
import {
  ORDER_STATUS_BY_STOP,
  isStopFinished,
  type DeliveryRoute,
  type RouteStatus,
  type Stop,
} from './domain/DeliveryRoute';
import type { RouteFileParser } from './import/RouteFileParser';
import type { StopDraft, StopGrouper } from './import/StopGrouper';
import type { RouteRepository } from './RouteRepository';
import type { UpdateStopInput } from './route.schemas';

export interface ImportRouteInput {
  userId: string;
  file: { buffer: Buffer; originalName: string };
  origin: GeoPoint;
  criterion: OptimizationCriterion;
  name?: string;
}

const optional = (value: string): string | undefined => value || undefined;

export class RouteService {
  constructor(
    private readonly routes: RouteRepository,
    private readonly parser: RouteFileParser,
    private readonly grouper: StopGrouper,
    private readonly planner: RoutePlanner,
    private readonly driverLocations: DriverLocationStore,
  ) {}

  async import({ userId, file, origin, criterion, name }: ImportRouteInput): Promise<DeliveryRoute> {
    const { rows, skipped } = await this.parser.parse(file.buffer);
    const stops = this.grouper.group(rows).map((draft) => this.toStop(draft));
    const plan = await this.planner.plan({ origin, points: stops.map((stop) => stop.location), criterion });
    plan.order.forEach((stopIndex, position) => {
      stops[stopIndex].optimizedOrder = position + 1;
    });

    const timestamp = nowIso();
    return this.routes.save({
      id: newId(),
      userId,
      name: name || path.parse(file.originalName).name,
      status: 'active',
      criterion,
      origin,
      stops: this.sortByVisit(stops),
      geometry: plan.geometry,
      comparison: plan.comparison,
      skippedRows: skipped,
      createdAt: timestamp,
      startedAt: timestamp,
      updatedAt: timestamp,
    });
  }

  list(userId: string, status?: RouteStatus): Promise<DeliveryRoute[]> {
    return this.routes.findByUser(userId, status);
  }

  async get(userId: string, routeId: string): Promise<DeliveryRoute> {
    const route = await this.routes.findById(routeId);
    if (!route || route.userId !== userId) throw AppError.notFound('Rota');
    return route;
  }

  async updateStop(userId: string, routeId: string, stopId: string, input: UpdateStopInput): Promise<DeliveryRoute> {
    const route = await this.getActive(userId, routeId);
    const stop = route.stops.find((item) => item.id === stopId);
    if (!stop) throw AppError.notFound('Parada');

    stop.status = input.status;
    stop.failureReason = input.status === 'failed' ? input.failureReason : undefined;
    stop.updatedAt = nowIso();
    stop.orders.forEach((order) => {
      order.status = ORDER_STATUS_BY_STOP[input.status];
    });
    return this.touch(route);
  }

  async startTracking(userId: string, routeId: string, stopId: string): Promise<{ route: DeliveryRoute; token: string }> {
    const route = await this.getActive(userId, routeId);
    const stop = route.stops.find((item) => item.id === stopId);
    if (!stop) throw AppError.notFound('Parada');
    if (isStopFinished(stop)) throw AppError.unprocessable('Esta parada já foi finalizada.');

    stop.status = 'on_the_way';
    stop.trackingToken ??= randomBytes(18).toString('base64url');
    stop.updatedAt = nowIso();
    return { route: await this.touch(route), token: stop.trackingToken };
  }

  async reportLocation(userId: string, routeId: string, position: GeoPoint): Promise<void> {
    await this.getActive(userId, routeId);
    this.driverLocations.set(routeId, position);
  }

  async reoptimize(userId: string, routeId: string, position: GeoPoint): Promise<DeliveryRoute> {
    const route = await this.getActive(userId, routeId);
    const done = route.stops.filter(isStopFinished);
    const pending = route.stops.filter((stop) => !isStopFinished(stop));
    if (!pending.length) throw AppError.unprocessable('Não há paradas pendentes para reotimizar.');

    const plan = await this.planner.plan({
      origin: position,
      points: pending.map((stop) => stop.location),
      criterion: route.criterion,
    });
    route.stops = [...done, ...plan.order.map((index) => pending[index])];
    route.stops.forEach((stop, index) => {
      stop.optimizedOrder = index + 1;
    });
    route.geometry = plan.geometry;
    route.reoptimizedAt = nowIso();
    return this.touch(route);
  }

  async finish(userId: string, routeId: string): Promise<DeliveryRoute> {
    const route = await this.getActive(userId, routeId);
    route.status = 'finished';
    route.finishedAt = nowIso();
    this.driverLocations.clear(routeId);
    return this.touch(route);
  }

  private async getActive(userId: string, routeId: string): Promise<DeliveryRoute> {
    const route = await this.get(userId, routeId);
    if (route.status !== 'active') throw AppError.unprocessable('Esta rota já foi finalizada.');
    return route;
  }

  private touch(route: DeliveryRoute): Promise<DeliveryRoute> {
    route.updatedAt = nowIso();
    return this.routes.save(route);
  }

  private sortByVisit(stops: Stop[]): Stop[] {
    return [...stops].sort((a, b) => a.optimizedOrder - b.optimizedOrder);
  }

  private toStop({ sequence, base, orderCodes }: StopDraft): Stop {
    return {
      id: newId(),
      originalSequence: sequence,
      optimizedOrder: sequence,
      address: base.address,
      neighborhood: base.neighborhood,
      city: base.city,
      zipCode: optional(base.zipCode),
      recipientName: optional(base.recipient),
      phone: optional(base.phone),
      complement: optional(base.complement),
      notes: optional(base.notes),
      location: base.location,
      orders: orderCodes.map((code) => ({ id: newId(), code, status: 'pending' })),
      status: 'pending',
    };
  }
}
