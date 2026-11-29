export type MatrixSource = 'osrm' | 'haversine';
export type OptimizationCriterion = 'distance' | 'duration';
export type CostFunction = (from: number, to: number) => number;

export class DistanceMatrix {
  constructor(
    private readonly distances: number[][],
    private readonly durations: number[][],
    readonly source: MatrixSource,
  ) {
    if (distances.length !== durations.length) {
      throw new Error('As matrizes de distância e duração têm tamanhos diferentes.');
    }
  }

  get size(): number {
    return this.distances.length;
  }

  distance(from: number, to: number): number {
    return this.distances[from][to];
  }

  duration(from: number, to: number): number {
    return this.durations[from][to];
  }

  cost(criterion: OptimizationCriterion): CostFunction {
    return criterion === 'distance'
      ? (from, to) => this.distance(from, to)
      : (from, to) => this.duration(from, to);
  }

  subset(vertices: number[]): DistanceMatrix {
    const pick = (matrix: number[][]) => vertices.map((i) => vertices.map((j) => matrix[i][j]));
    return new DistanceMatrix(pick(this.distances), pick(this.durations), this.source);
  }
}
