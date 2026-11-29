import type { GeoPoint } from '../../../shared/geo';
import { DistanceMatrix } from '../DistanceMatrix';
import type { HaversineEstimator } from './HaversineEstimator';
import type { RoutingProvider } from './RoutingProvider';

export class HaversineProvider implements RoutingProvider {
  constructor(private readonly estimator: HaversineEstimator) {}

  async buildMatrix(points: GeoPoint[]): Promise<DistanceMatrix> {
    const build = (fn: (a: GeoPoint, b: GeoPoint) => number) => points.map((a) => points.map((b) => fn(a, b)));
    return new DistanceMatrix(
      build((a, b) => this.estimator.distance(a, b)),
      build((a, b) => this.estimator.duration(a, b)),
      'haversine',
    );
  }

  async buildGeometry(points: GeoPoint[]): Promise<GeoPoint[]> {
    return points;
  }
}
