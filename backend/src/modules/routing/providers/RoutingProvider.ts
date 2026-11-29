import type { GeoPoint } from '../../../shared/geo';
import type { DistanceMatrix } from '../DistanceMatrix';

export interface RoutingProvider {
  buildMatrix(points: GeoPoint[]): Promise<DistanceMatrix>;
  buildGeometry(points: GeoPoint[]): Promise<GeoPoint[]>;
}
