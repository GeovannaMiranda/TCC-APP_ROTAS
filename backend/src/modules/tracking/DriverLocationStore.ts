import type { GeoPoint } from '../../shared/geo';

export interface DriverLocation extends GeoPoint {
  updatedAt: string;
}

export class DriverLocationStore {
  private readonly byRoute = new Map<string, DriverLocation>();

  set(routeId: string, { lat, lng }: GeoPoint): void {
    this.byRoute.set(routeId, { lat, lng, updatedAt: new Date().toISOString() });
  }

  get(routeId: string): DriverLocation | undefined {
    return this.byRoute.get(routeId);
  }

  clear(routeId: string): void {
    this.byRoute.delete(routeId);
  }
}
