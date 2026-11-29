import type { GeoPoint } from '../../../shared/geo';
import { DistanceMatrix } from '../DistanceMatrix';
import type { HaversineEstimator } from './HaversineEstimator';
import type { RoutingProvider } from './RoutingProvider';

interface OsrmTableResponse {
  code: string;
  message?: string;
  distances?: (number | null)[][];
  durations?: (number | null)[][];
}

interface OsrmRouteResponse {
  code: string;
  message?: string;
  routes?: { geometry: { coordinates: [number, number][] } }[];
}

export class OsrmClient implements RoutingProvider {
  constructor(
    private readonly baseUrl: string,
    private readonly profile: string,
    private readonly estimator: HaversineEstimator,
    private readonly timeoutMs = 20_000,
  ) {}

  async buildMatrix(points: GeoPoint[]): Promise<DistanceMatrix> {
    const data = await this.request<OsrmTableResponse>('table', points, { annotations: 'distance,duration' });
    if (!data.distances || !data.durations) throw new Error('OSRM não retornou a matriz completa.');

    const fill = (matrix: (number | null)[][], estimate: (a: GeoPoint, b: GeoPoint) => number) =>
      matrix.map((row, i) => row.map((value, j) => value ?? estimate(points[i], points[j])));

    return new DistanceMatrix(
      fill(data.distances, (a, b) => this.estimator.distance(a, b)),
      fill(data.durations, (a, b) => this.estimator.duration(a, b)),
      'osrm',
    );
  }

  async buildGeometry(points: GeoPoint[]): Promise<GeoPoint[]> {
    if (points.length < 2) return points;
    const data = await this.request<OsrmRouteResponse>('route', points, { overview: 'full', geometries: 'geojson' });
    const coordinates = data.routes?.[0]?.geometry.coordinates;
    if (!coordinates?.length) throw new Error('OSRM não retornou o traçado da rota.');
    return coordinates.map(([lng, lat]) => ({ lat, lng }));
  }

  private async request<T extends { code: string; message?: string }>(
    service: 'table' | 'route',
    points: GeoPoint[],
    params: Record<string, string>,
  ): Promise<T> {
    const coordinates = points.map(({ lat, lng }) => `${lng},${lat}`).join(';');
    const query = new URLSearchParams(params).toString();
    const url = `${this.baseUrl}/${service}/v1/${this.profile}/${coordinates}?${query}`;

    const startedAt = Date.now();
    const response = await fetch(url, { signal: AbortSignal.timeout(this.timeoutMs) });
    const data = (await response.json()) as T;
    console.log(`  OSRM ${service}: ${points.length} pontos, ${response.status}, ${Date.now() - startedAt} ms`);
    if (!response.ok || data.code !== 'Ok') {
      throw new Error(`OSRM ${service} falhou (${response.status}): ${data.message ?? data.code}`);
    }
    return data;
  }
}
