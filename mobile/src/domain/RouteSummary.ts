import type { DeliveryRoute, OrderStatus } from '@/types/domain';
import { isStopFinished } from './stopStatus';

export interface RouteSummary {
  totalPackages: number;
  delivered: number;
  toDeliver: number;
  failed: number;
  totalStops: number;
  finishedStops: number;
  progress: number;
}

export class RouteSummaryCalculator {
  static readonly EMPTY: RouteSummary = {
    totalPackages: 0,
    delivered: 0,
    toDeliver: 0,
    failed: 0,
    totalStops: 0,
    finishedStops: 0,
    progress: 0,
  };

  static from(route: DeliveryRoute | null | undefined): RouteSummary {
    if (!route) return RouteSummaryCalculator.EMPTY;

    const orders = route.stops.flatMap((stop) => stop.orders);
    const count = (status: OrderStatus) => orders.filter((order) => order.status === status).length;
    const delivered = count('delivered');
    const failed = count('failed');

    return {
      totalPackages: orders.length,
      delivered,
      toDeliver: count('pending'),
      failed,
      totalStops: route.stops.length,
      finishedStops: route.stops.filter(isStopFinished).length,
      progress: orders.length ? (delivered + failed) / orders.length : 0,
    };
  }
}
