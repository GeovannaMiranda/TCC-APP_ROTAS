import { round } from '../../shared/utils/text';
import type { DistanceMatrix, MatrixSource } from './DistanceMatrix';
import { pathCost } from './pathCost';

export interface SequenceMetrics {
  distanceKm: number;
  durationMin: number;
}

export interface RouteComparison {
  hub: SequenceMetrics;
  optimized: SequenceMetrics;
  distanceGainKm: number;
  distanceGainPct: number;
  durationGainMin: number;
  durationGainPct: number;
  matrixSource: MatrixSource;
}

export const measureSequence = (path: number[], matrix: DistanceMatrix): SequenceMetrics => ({
  distanceKm: round(pathCost(path, matrix.cost('distance')) / 1000, 2),
  durationMin: round(pathCost(path, matrix.cost('duration')) / 60, 1),
});

const percentOf = (gain: number, base: number): number => (base > 0 ? round((gain / base) * 100, 1) : 0);

export function compareSequences(
  hub: SequenceMetrics,
  optimized: SequenceMetrics,
  matrixSource: MatrixSource,
): RouteComparison {
  const distanceGainKm = round(hub.distanceKm - optimized.distanceKm, 2);
  const durationGainMin = round(hub.durationMin - optimized.durationMin, 1);
  return {
    hub,
    optimized,
    distanceGainKm,
    distanceGainPct: percentOf(distanceGainKm, hub.distanceKm),
    durationGainMin,
    durationGainPct: percentOf(durationGainMin, hub.durationMin),
    matrixSource,
  };
}
