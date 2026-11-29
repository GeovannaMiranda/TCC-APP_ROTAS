import type { CostFunction } from './DistanceMatrix';
import type { TourConstructor, TourImprover } from './strategies/contracts';

export class RouteOptimizer {
  constructor(
    private readonly constructorStrategy: TourConstructor,
    private readonly improvers: TourImprover[] = [],
  ) {}

  optimize(size: number, cost: CostFunction): number[] {
    const initial = this.constructorStrategy.build(size, cost);
    return this.improvers.reduce((path, improver) => improver.improve(path, cost), initial);
  }
}
