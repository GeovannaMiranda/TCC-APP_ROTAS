import { haversineMeters, type GeoPoint } from '../../../shared/geo';

export class HaversineEstimator {
  constructor(
    private readonly detourFactor = 1.3,
    private readonly averageSpeedKmh = 25,
  ) {}

  distance(a: GeoPoint, b: GeoPoint): number {
    return haversineMeters(a, b) * this.detourFactor;
  }

  duration(a: GeoPoint, b: GeoPoint): number {
    return this.distance(a, b) / ((this.averageSpeedKmh * 1000) / 3600);
  }
}
