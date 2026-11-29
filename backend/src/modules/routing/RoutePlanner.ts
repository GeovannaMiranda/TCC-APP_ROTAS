import { AppError } from '../../shared/errors/AppError';
import type { GeoPoint } from '../../shared/geo';
import type { OptimizationCriterion } from './DistanceMatrix';
import { compareSequences, measureSequence, type RouteComparison } from './metrics';
import type { RoutingProvider } from './providers/RoutingProvider';
import type { RouteOptimizer } from './RouteOptimizer';

export interface PlanInput {
  origin: GeoPoint;
  points: GeoPoint[];
  criterion: OptimizationCriterion;
}

export interface PlanResult {
  order: number[];
  comparison: RouteComparison;
  geometry: GeoPoint[];
}

export class RoutePlanner {
  constructor(
    private readonly routing: RoutingProvider,
    private readonly optimizer: RouteOptimizer,
  ) {}

  async plan({ origin, points, criterion }: PlanInput): Promise<PlanResult> {
    if (!points.length) throw AppError.unprocessable('A rota não possui paradas válidas.');

    const vertices = [origin, ...points];
    const matrix = await this.routing.buildMatrix(vertices);
    const hubPath = vertices.map((_, index) => index);
    const optimizedPath = this.optimizer.optimize(matrix.size, matrix.cost(criterion));
    const geometry = await this.routing.buildGeometry(optimizedPath.map((index) => vertices[index]));

    return {
      order: optimizedPath.slice(1).map((vertex) => vertex - 1),
      comparison: compareSequences(
        measureSequence(hubPath, matrix),
        measureSequence(optimizedPath, matrix),
        matrix.source,
      ),
      geometry,
    };
  }
}
