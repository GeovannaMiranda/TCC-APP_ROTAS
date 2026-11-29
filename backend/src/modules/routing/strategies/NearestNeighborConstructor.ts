import type { CostFunction } from '../DistanceMatrix';
import type { TourConstructor } from './contracts';

export class NearestNeighborConstructor implements TourConstructor {
  build(size: number, cost: CostFunction): number[] {
    const path = [0];
    const visited = new Set(path);

    while (path.length < size) {
      const current = path[path.length - 1];
      let next = -1;
      let best = Infinity;
      for (let candidate = 1; candidate < size; candidate++) {
        if (visited.has(candidate)) continue;
        const weight = cost(current, candidate);
        if (weight < best) {
          best = weight;
          next = candidate;
        }
      }
      path.push(next);
      visited.add(next);
    }
    return path;
  }
}
