import { appendFile, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { buildRoutingToolkit } from '../container';
import type { DistanceMatrix } from '../modules/routing/DistanceMatrix';
import { compareSequences, measureSequence } from '../modules/routing/metrics';
import { pathCost } from '../modules/routing/pathCost';
import { ExhaustiveSolver } from '../modules/routing/strategies/ExhaustiveSolver';
import { RouteFileParser } from '../modules/routes/import/RouteFileParser';
import { StopGrouper } from '../modules/routes/import/StopGrouper';
import { round } from '../shared/utils/text';

const MAX_SUBSET_STOPS = 9;
const RESULTS_FILE = 'experiment-results.csv';

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sample(vertices: number[], amount: number, random: () => number): number[] {
  const pool = [...vertices];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, amount);
}

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

function measureGaps(matrix: DistanceMatrix, samples: number, seed: number, optimize: (m: DistanceMatrix) => number[]) {
  const exact = new ExhaustiveSolver();
  const random = seededRandom(seed);
  const stops = Array.from({ length: matrix.size - 1 }, (_, index) => index + 1);
  const subsetSize = Math.min(MAX_SUBSET_STOPS, stops.length);

  return Array.from({ length: samples }, () => {
    const subset = matrix.subset([0, ...sample(stops, subsetSize, random)]);
    const cost = subset.cost('distance');
    const heuristic = pathCost(optimize(subset), cost);
    const optimum = pathCost(exact.build(subset.size, cost), cost);
    return optimum > 0 ? ((heuristic - optimum) / optimum) * 100 : 0;
  });
}

async function main(): Promise<void> {
  const [file, lat, lng, samplesArg = '10', seedArg = '42'] = process.argv.slice(2);
  if (!file || !lat || !lng) {
    console.error('Uso: npm run experiment -- <arquivo> <latOrigem> <lngOrigem> [amostras] [semente]');
    process.exit(1);
  }

  const { routing, optimizer } = buildRoutingToolkit();
  const { rows, skipped } = await new RouteFileParser().parse(await readFile(file));
  const drafts = new StopGrouper().group(rows);
  const vertices = [{ lat: Number(lat), lng: Number(lng) }, ...drafts.map((draft) => draft.base.location)];

  const matrix = await routing.buildMatrix(vertices);
  const optimize = (m: DistanceMatrix) => optimizer.optimize(m.size, m.cost('distance'));
  const hubPath = vertices.map((_, index) => index);
  const comparison = compareSequences(measureSequence(hubPath, matrix), measureSequence(optimize(matrix), matrix), matrix.source);
  const gaps = measureGaps(matrix, Number(samplesArg), Number(seedArg), optimize);

  const summary = {
    arquivo: path.basename(file),
    paradas: drafts.length,
    pacotes: rows.length,
    linhasDescartadas: skipped,
    fonteMatriz: matrix.source,
    hubKm: comparison.hub.distanceKm,
    reordKm: comparison.optimized.distanceKm,
    deltaKm: comparison.distanceGainKm,
    deltaPct: comparison.distanceGainPct,
    hubMin: comparison.hub.durationMin,
    reordMin: comparison.optimized.durationMin,
    deltaMin: comparison.durationGainMin,
    lacunaMediaPct: round(gaps.reduce((a, b) => a + b, 0) / gaps.length, 2),
    lacunaMedianaPct: round(median(gaps), 2),
    lacunaMaxPct: round(Math.max(...gaps), 2),
    amostras: gaps.length,
    semente: Number(seedArg),
  };
  console.table(summary);

  const header = Object.keys(summary).join(';');
  const exists = await stat(RESULTS_FILE).then(() => true, () => false);
  await appendFile(RESULTS_FILE, `${exists ? '' : `${header}\n`}${Object.values(summary).join(';')}\n`);
  console.log(`Resultado acrescentado em ${RESULTS_FILE}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
