/**
 * Experimento computacional do TCC.
 *
 * Uso:
 *   npm run experiment -- <arquivo.xlsx|csv> [opções]
 *
 * Opções:
 *   --origem=lat,lng       ponto de partida (padrão: a primeira parada da sequência do hub)
 *   --subrotas=30          número de sub-rotas sorteadas na simulação
 *   --tamanho=15           paradas por sub-rota
 *   --lacunas=30           subconjuntos para medir a lacuna até o ótimo (até 9 paradas)
 *   --semente=42           semente do sorteio (mesma semente, mesmos resultados)
 *   --saida=resultados-experimento.tex
 *   --permitir-estimativa  aceita a matriz por linha reta se o OSRM falhar (só para teste)
 *
 * Usa apenas as paradas numeradas do arquivo, na ordem do hub. Para cada instância,
 * compara três sequências que partem do mesmo ponto e são medidas sobre a mesma
 * matriz de distâncias, como caminho aberto:
 *   - hub: a ordem do arquivo;
 *   - reordenada: vizinho mais próximo + 2-opt;
 *   - hub + 2-opt: o 2-opt aplicado diretamente sobre a ordem do hub
 *     (análise complementar; por construção, nunca é pior que o hub).
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { buildRoutingToolkit } from '../container';
import { mean, median, wilcoxonSignedRankGreater } from '../modules/experiment/statistics';
import type { DistanceMatrix } from '../modules/routing/DistanceMatrix';
import { measureSequence, type SequenceMetrics } from '../modules/routing/metrics';
import { pathCost } from '../modules/routing/pathCost';
import { ExhaustiveSolver } from '../modules/routing/strategies/ExhaustiveSolver';
import { TwoOptImprover } from '../modules/routing/strategies/TwoOptImprover';
import { RouteFileParser } from '../modules/routes/import/RouteFileParser';
import { StopGrouper } from '../modules/routes/import/StopGrouper';
import type { GeoPoint } from '../shared/geo';
import { round } from '../shared/utils/text';

const MAX_GAP_STOPS = 9;

interface Options {
  file: string;
  origin?: GeoPoint;
  subRoutes: number;
  subRouteSize: number;
  gapSamples: number;
  seed: number;
  output: string;
  allowEstimate: boolean;
}

function parseOptions(argv: string[]): Options {
  const flags = new Map(
    argv.filter((a) => a.startsWith('--')).map((a) => {
      const [key, value = 'true'] = a.slice(2).split('=');
      return [key, value] as const;
    }),
  );
  const file = argv.find((a) => !a.startsWith('--'));
  if (!file) {
    console.error('Uso: npm run experiment -- <arquivo.xlsx|csv> [--origem=lat,lng] [--subrotas=30] [--tamanho=15]');
    process.exit(1);
  }
  const origin = flags.get('origem')?.split(',').map(Number);
  return {
    file,
    origin: origin?.length === 2 ? { lat: origin[0], lng: origin[1] } : undefined,
    subRoutes: Number(flags.get('subrotas') ?? 30),
    subRouteSize: Number(flags.get('tamanho') ?? 15),
    gapSamples: Number(flags.get('lacunas') ?? 30),
    seed: Number(flags.get('semente') ?? 42),
    output: flags.get('saida') ?? 'resultados-experimento.tex',
    allowEstimate: flags.has('permitir-estimativa'),
  };
}

/** Gerador pseudoaleatório com semente (mulberry32). */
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

/** Sorteia `amount` itens sem reposição e devolve em ordem crescente (preserva a ordem do hub). */
function sampleSorted(items: number[], amount: number, random: () => number): number[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, amount).sort((a, b) => a - b);
}

interface Comparison {
  hub: SequenceMetrics;
  optimized: SequenceMetrics;
  hubImproved: SequenceMetrics;
}

async function main(): Promise<void> {
  const options = parseOptions(process.argv.slice(2));
  const { routing, optimizer } = buildRoutingToolkit();
  const optimize = (m: DistanceMatrix) => optimizer.optimize(m.size, m.cost('distance'));
  const twoOpt = new TwoOptImprover();
  const identity = (size: number) => Array.from({ length: size }, (_, i) => i);

  const { rows } = await new RouteFileParser().parse(await readFile(options.file));
  const stops = new StopGrouper().group(rows).filter((stop) => stop.numbered);
  if (stops.length < 3) throw new Error('São necessárias ao menos 3 paradas numeradas (com a ordem do hub).');
  const packages = stops.reduce((total, stop) => total + stop.orderCodes.length, 0);

  // Vértice 0 = ponto de partida (origem informada ou a primeira parada do hub).
  const hasOrigin = Boolean(options.origin);
  const vertices = [...(options.origin ? [options.origin] : []), ...stops.map((stop) => stop.base.location)];
  const matrix = await routing.buildMatrix(vertices);
  if (matrix.source !== 'osrm' && !options.allowEstimate) {
    throw new Error('O OSRM não respondeu e a matriz seria estimada por linha reta. Rode de novo (ou use --permitir-estimativa só para teste).');
  }
  const stopVertices = identity(vertices.length).slice(hasOrigin ? 1 : 0);

  const compare = (instance: number[]): Comparison => {
    const sub = matrix.subset(instance);
    const hubPath = identity(sub.size);
    return {
      hub: measureSequence(hubPath, sub),
      optimized: measureSequence(optimize(sub), sub),
      hubImproved: measureSequence(twoOpt.improve(hubPath, sub.cost('distance')), sub),
    };
  };
  const withStart = (chosen: number[]) => (hasOrigin ? [0, ...chosen] : chosen);

  // 1) Rota real completa
  const full = compare(identity(vertices.length));

  // 2) Simulação com sub-rotas que preservam a ordem do hub
  const random = seededRandom(options.seed);
  const size = Math.min(options.subRouteSize, stopVertices.length);
  const samples = Array.from({ length: options.subRoutes }, () => compare(withStart(sampleSorted(stopVertices, size, random))));
  const gainsPct = samples.map((s) => ((s.hub.distanceKm - s.optimized.distanceKm) / s.hub.distanceKm) * 100);
  const wilcoxon = wilcoxonSignedRankGreater(samples.map((s) => s.hub.distanceKm - s.optimized.distanceKm));
  const gainsHubOptPct = samples.map((s) => ((s.hub.distanceKm - s.hubImproved.distanceKm) / s.hub.distanceKm) * 100);
  const wilcoxonHubOpt = wilcoxonSignedRankGreater(samples.map((s) => s.hub.distanceKm - s.hubImproved.distanceKm));

  // 3) Lacuna até o ótimo (enumeração exata)
  const exact = new ExhaustiveSolver();
  const gapSize = Math.min(hasOrigin ? MAX_GAP_STOPS : MAX_GAP_STOPS + 1, stopVertices.length);
  const gaps = Array.from({ length: options.gapSamples }, () => {
    const sub = matrix.subset(withStart(sampleSorted(stopVertices, gapSize, random)));
    const cost = sub.cost('distance');
    const heuristic = pathCost(optimize(sub), cost);
    const optimum = pathCost(exact.build(sub.size, cost), cost);
    return optimum > 0 ? ((heuristic - optimum) / optimum) * 100 : 0;
  });

  const deltaKm = full.hub.distanceKm - full.optimized.distanceKm;
  const deltaMin = full.hub.durationMin - full.optimized.durationMin;
  const deltaHubOptKm = full.hub.distanceKm - full.hubImproved.distanceKm;
  const deltaHubOptMin = full.hub.durationMin - full.hubImproved.durationMin;
  const result = {
    arquivo: path.basename(options.file),
    paradas: stops.length,
    pacotes: packages,
    fonteMatriz: matrix.source,
    partida: hasOrigin ? 'origem informada' : 'primeira parada do hub',
    hubKm: full.hub.distanceKm,
    reordKm: full.optimized.distanceKm,
    deltaKm: round(deltaKm, 2),
    deltaPct: round((deltaKm / full.hub.distanceKm) * 100, 1),
    hubMin: full.hub.durationMin,
    reordMin: full.optimized.durationMin,
    deltaMin: round(deltaMin, 1),
    deltaMinPct: round((deltaMin / full.hub.durationMin) * 100, 1),
    hubOptKm: full.hubImproved.distanceKm,
    hubOptMin: full.hubImproved.durationMin,
    deltaHubOptKm: round(deltaHubOptKm, 2),
    deltaHubOptPct: round((deltaHubOptKm / full.hub.distanceKm) * 100, 1),
    deltaHubOptMin: round(deltaHubOptMin, 1),
    deltaHubOptMinPct: round((deltaHubOptMin / full.hub.durationMin) * 100, 1),
    subrotas: samples.length,
    paradasPorSubrota: size,
    subMediaPct: round(mean(gainsPct), 1),
    subMedianaPct: round(median(gainsPct), 1),
    subMinPct: round(Math.min(...gainsPct), 1),
    subMaxPct: round(Math.max(...gainsPct), 1),
    subReordMenor: samples.filter((s) => s.optimized.distanceKm < s.hub.distanceKm - 1e-9).length,
    subOptMediaPct: round(mean(gainsHubOptPct), 1),
    subOptMedianaPct: round(median(gainsHubOptPct), 1),
    subOptMaxPct: round(Math.max(...gainsHubOptPct), 1),
    subOptMelhorou: samples.filter((s) => s.hubImproved.distanceKm < s.hub.distanceKm - 1e-9).length,
    wilcoxonOptN: wilcoxonHubOpt.n,
    wilcoxonOptW: wilcoxonHubOpt.wPlus,
    wilcoxonOptP: wilcoxonHubOpt.pValue,
    wilcoxonN: wilcoxon.n,
    wilcoxonW: wilcoxon.wPlus,
    wilcoxonP: wilcoxon.pValue,
    wilcoxonMetodo: wilcoxon.method,
    lacunas: gaps.length,
    paradasPorLacuna: gapSize - (hasOrigin ? 0 : 1),
    lacunaMediaPct: round(mean(gaps), 2),
    lacunaMedianaPct: round(median(gaps), 2),
    lacunaMaxPct: round(Math.max(...gaps), 2),
    lacunaOtimas: gaps.filter((g) => g < 1e-6).length,
    semente: options.seed,
  };
  console.table(result);

  await writeFile(options.output, toLatexMacros(result), 'utf8');
  const csv = [
    'amostra;hubKm;reordKm;hub2optKm;ganhoReordPct;ganhoHub2optPct',
    ...samples.map((s, i) => `${i + 1};${s.hub.distanceKm};${s.optimized.distanceKm};${s.hubImproved.distanceKm};${round(gainsPct[i], 2)};${round(gainsHubOptPct[i], 2)}`),
  ];
  await writeFile(options.output.replace(/\.tex$/, '-subrotas.csv'), `${csv.join('\n')}\n`, 'utf8');
  console.log(`\nMacros para o LaTeX gravadas em ${options.output}`);
}

/** Número no formato brasileiro (vírgula decimal). */
const br = (value: number, decimals: number): string =>
  value.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/** Número no formato inglês (ponto decimal), para o Abstract. */
const en = (value: number, decimals: number): string => value.toFixed(decimals);

const pValueText = (p: number): string => (p < 0.001 ? '$p < 0{,}001$' : `$p = ${br(p, 3).replace(',', '{,}')}$`);

function toLatexMacros(r: Record<string, string | number>): string {
  const n = (key: string) => Number(r[key]);
  const change = (value: number, unit: string, pct: number) =>
    value >= 0 ? `redução de ${br(value, unit === 'km' ? 2 : 1)}~${unit} (${br(pct, 1)}\\%)` : `aumento de ${br(-value, unit === 'km' ? 2 : 1)}~${unit} (${br(-pct, 1)}\\%)`;
  const rejects = n('wilcoxonP') < 0.05;
  const rejectsHubOpt = n('wilcoxonOptP') < 0.05;
  const hubOptImproved = n('deltaHubOptKm') > 0.005;
  const macros: Record<string, string> = {
    expArquivo: String(r.arquivo).replace(/_/g, '\\_'),
    expParadas: String(r.paradas),
    expPacotes: String(r.pacotes),
    expPartida: String(r.partida),
    expHubKm: br(n('hubKm'), 2),
    expReordKm: br(n('reordKm'), 2),
    expDeltaKm: br(n('deltaKm'), 2),
    expDeltaPct: br(n('deltaPct'), 1),
    expHubMin: br(n('hubMin'), 1),
    expReordMin: br(n('reordMin'), 1),
    expDeltaMin: br(n('deltaMin'), 1),
    expDeltaMinPct: br(n('deltaMinPct'), 1),
    expVariacaoDistancia: change(n('deltaKm'), 'km', n('deltaPct')),
    expVariacaoTempo: change(n('deltaMin'), 'min', n('deltaMinPct')),
    expSubN: String(r.subrotas),
    expSubTam: String(r.paradasPorSubrota),
    expSubMediaPct: br(n('subMediaPct'), 1),
    expSubMedianaPct: br(n('subMedianaPct'), 1),
    expSubMinPct: br(n('subMinPct'), 1),
    expSubMaxPct: br(n('subMaxPct'), 1),
    expSubReordMenor: String(r.subReordMenor),
    expWilcoxonN: String(r.wilcoxonN),
    expWilcoxonW: br(n('wilcoxonW'), 1),
    expWilcoxonP: pValueText(n('wilcoxonP')),
    expWilcoxonMetodo: String(r.wilcoxonMetodo),
    expWilcoxonConclusao: rejects
      ? 'o que permite rejeitar $H_0$ ao nível de significância de 5\\%'
      : 'o que não permite rejeitar $H_0$ ao nível de significância de 5\\%',
    expLacunaN: String(r.lacunas),
    expLacunaParadas: String(r.paradasPorLacuna),
    expLacunaMediaPct: br(n('lacunaMediaPct'), 2),
    expLacunaMedianaPct: br(n('lacunaMedianaPct'), 2),
    expLacunaMaxPct: br(n('lacunaMaxPct'), 2),
    expLacunaOtimas: String(r.lacunaOtimas),
    expSemente: String(r.semente),
    expHubOptKm: br(n('hubOptKm'), 2),
    expHubOptMin: br(n('hubOptMin'), 1),
    expDeltaHubOptKm: br(n('deltaHubOptKm'), 2),
    expDeltaHubOptPct: br(n('deltaHubOptPct'), 1),
    expDeltaHubOptMin: br(n('deltaHubOptMin'), 1),
    expDeltaHubOptMinPct: br(n('deltaHubOptMinPct'), 1),
    expVariacaoHubOpt: hubOptImproved ? change(n('deltaHubOptKm'), 'km', n('deltaHubOptPct')) : 'nenhuma redução na distância',
    expHubOptInterpretacao: hubOptImproved
      ? 'o que mostra que a sequência fornecida pelo hub ainda pode ser encurtada por uma busca local simples'
      : 'o que indica que a sequência fornecida pelo hub já é um ótimo local em relação ao 2-opt',
    expSubOptMediaPct: br(n('subOptMediaPct'), 1),
    expSubOptMedianaPct: br(n('subOptMedianaPct'), 1),
    expSubOptMaxPct: br(n('subOptMaxPct'), 1),
    expSubOptMelhorou: String(r.subOptMelhorou),
    expWilcoxonOptN: String(r.wilcoxonOptN),
    expWilcoxonOptW: br(n('wilcoxonOptW'), 1),
    expWilcoxonOptP: pValueText(n('wilcoxonOptP')),
    expWilcoxonOptConclusao: rejectsHubOpt
      ? 'o que permite rejeitar $H_0$ ao nível de significância de 5\\%'
      : 'o que não permite rejeitar $H_0$ ao nível de significância de 5\\%',
    expVariacaoHubOptEn: hubOptImproved
      ? `a reduction of ${en(n('deltaHubOptKm'), 2)}~km (${en(n('deltaHubOptPct'), 1)}\\%)`
      : 'no reduction in distance',
    expHubOptInterpretacaoEn: hubOptImproved
      ? 'which shows that the hub sequence can still be shortened by a simple local search'
      : 'which indicates that the hub sequence is already a local optimum with respect to 2-opt',
    expVariacaoDistanciaEn:
      n('deltaKm') >= 0
        ? `a reduction of ${en(n('deltaKm'), 2)}~km (${en(n('deltaPct'), 1)}\\%)`
        : `an increase of ${en(-n('deltaKm'), 2)}~km (${en(-n('deltaPct'), 1)}\\%)`,
    expSubMedianaPctEn: en(n('subMedianaPct'), 1),
    expWilcoxonPEn: n('wilcoxonP') < 0.001 ? '$p < 0.001$' : `$p = ${en(n('wilcoxonP'), 3)}$`,
    expLacunaMediaPctEn: en(n('lacunaMediaPct'), 2),
    expFonte: r.fonteMatriz === 'osrm' ? 'OSRM sobre dados do OpenStreetMap' : 'estimativa por linha reta (OSRM indisponível)',
    expAvisoFonte: r.fonteMatriz === 'osrm' ? '' : '\\todo{Números de teste, sem OSRM: rode o experimento novamente antes de entregar}',
  };
  const header = `% Gerado por "npm run experiment" em ${new Date().toISOString()}. Não edite à mão.\n`;
  return header + Object.entries(macros).map(([name, value]) => `\\newcommand{\\${name}}{${value}}`).join('\n') + '\n';
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
