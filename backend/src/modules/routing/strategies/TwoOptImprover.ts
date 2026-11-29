import type { CostFunction } from '../DistanceMatrix';
import { pathCost } from '../pathCost';
import type { TourImprover } from './contracts';

const EPSILON = 1e-9;

export class TwoOptImprover implements TourImprover {
  constructor(private readonly maxPasses = 500) {}

  improve(path: number[], cost: CostFunction): number[] {
    let best = [...path];
    let bestCost = pathCost(best, cost);

    for (let pass = 0; pass < this.maxPasses; pass++) {
      let improved = false;
      for (let i = 1; i < best.length - 1; i++) {
        for (let k = i + 1; k < best.length; k++) {
          const candidate = this.reverseSegment(best, i, k);
          const candidateCost = pathCost(candidate, cost);
          if (candidateCost + EPSILON < bestCost) {
            best = candidate;
            bestCost = candidateCost;
            improved = true;
          }
        }
      }
      if (!improved) break;
    }
    return best;
  }

  private reverseSegment(path: number[], start: number, end: number): number[] {
    return [...path.slice(0, start), ...path.slice(start, end + 1).reverse(), ...path.slice(end + 1)];
  }
}
