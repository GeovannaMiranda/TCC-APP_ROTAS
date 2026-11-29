/** Estatística descritiva e teste de Wilcoxon dos postos sinalizados (unilateral). */

export const mean = (values: number[]): number => values.reduce((a, b) => a + b, 0) / values.length;

export function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Função de distribuição da normal padrão (aproximação de Abramowitz e Stegun 7.1.26). */
function normalCdf(z: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const erf = 1 - poly * Math.exp(-(z * z) / 2);
  return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}

export interface WilcoxonResult {
  /** Pares com diferença diferente de zero. */
  n: number;
  /** Soma dos postos das diferenças positivas. */
  wPlus: number;
  /** p-valor unilateral para H1: as diferenças tendem a ser positivas. */
  pValue: number;
  method: 'exato' | 'aproximação normal';
}

/**
 * H0: a mediana das diferenças é zero; H1: é maior que zero.
 * Diferenças nulas são descartadas; empates recebem o posto médio.
 * Sem empates e com n <= 50, o p-valor é exato (distribuição de W+ por programação dinâmica).
 */
export function wilcoxonSignedRankGreater(differences: number[], epsilon = 1e-9): WilcoxonResult {
  const nonZero = differences.filter((d) => Math.abs(d) > epsilon);
  const n = nonZero.length;
  if (n === 0) return { n, wPlus: 0, pValue: 1, method: 'exato' };

  const ordered = nonZero.map((d) => ({ d, abs: Math.abs(d) })).sort((a, b) => a.abs - b.abs);
  const ranks = new Array<number>(n);
  let hasTies = false;
  let tieCorrection = 0;
  for (let i = 0; i < n; ) {
    let j = i;
    while (j + 1 < n && Math.abs(ordered[j + 1].abs - ordered[i].abs) <= epsilon) j++;
    const size = j - i + 1;
    if (size > 1) {
      hasTies = true;
      tieCorrection += size ** 3 - size;
    }
    for (let k = i; k <= j; k++) ranks[k] = (i + j + 2) / 2;
    i = j + 1;
  }
  const wPlus = ordered.reduce((sum, item, index) => sum + (item.d > 0 ? ranks[index] : 0), 0);

  if (!hasTies && n <= 50) {
    // P(W+ = s) quando cada posto entra com probabilidade 1/2.
    const maxSum = (n * (n + 1)) / 2;
    let distribution = new Array<number>(maxSum + 1).fill(0);
    distribution[0] = 1;
    for (let rank = 1; rank <= n; rank++) {
      const next = new Array<number>(maxSum + 1).fill(0);
      for (let s = 0; s <= maxSum; s++) {
        if (!distribution[s]) continue;
        next[s] += distribution[s] / 2;
        if (s + rank <= maxSum) next[s + rank] += distribution[s] / 2;
      }
      distribution = next;
    }
    const pValue = distribution.slice(Math.round(wPlus)).reduce((a, b) => a + b, 0);
    return { n, wPlus, pValue: Math.min(1, pValue), method: 'exato' };
  }

  const expected = (n * (n + 1)) / 4;
  const variance = (n * (n + 1) * (2 * n + 1)) / 24 - tieCorrection / 48;
  const z = (wPlus - expected - 0.5) / Math.sqrt(variance);
  return { n, wPlus, pValue: 1 - normalCdf(z), method: 'aproximação normal' };
}
