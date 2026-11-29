import type { CostFunction } from '../DistanceMatrix';
import type { TourConstructor } from './contracts';

export class ExhaustiveSolver implements TourConstructor {
  constructor(private readonly maxVertices = 10) {}

  build(size: number, cost: CostFunction): number[] {
    if (size > this.maxVertices) {
      throw new Error(`A enumeração está limitada a ${this.maxVertices} vértices (origem + ${this.maxVertices - 1} paradas).`);
    }
    let best: number[] = [0];
    let bestCost = Infinity;
    const path = [0];
    const used = new Array<boolean>(size).fill(false);
    used[0] = true;

    const visit = (accumulated: number): void => {
      if (accumulated >= bestCost) return;
      if (path.length === size) {
        bestCost = accumulated;
        best = [...path];
        return;
      }
      const last = path[path.length - 1];
      for (let next = 1; next < size; next++) {
        if (used[next]) continue;
        used[next] = true;
        path.push(next);
        visit(accumulated + cost(last, next));
        path.pop();
        used[next] = false;
      }
    };

    visit(0);
    return best;
  }
}
