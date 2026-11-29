import type { CostFunction } from '../DistanceMatrix';

export interface TourConstructor {
  build(size: number, cost: CostFunction): number[];
}

export interface TourImprover {
  improve(path: number[], cost: CostFunction): number[];
}
