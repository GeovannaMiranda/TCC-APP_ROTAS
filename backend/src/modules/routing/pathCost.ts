import type { CostFunction } from './DistanceMatrix';

export const pathCost = (path: number[], cost: CostFunction): number =>
  path.slice(1).reduce((total, vertex, index) => total + cost(path[index], vertex), 0);
