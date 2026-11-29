import { normalizeKey } from '../../../shared/utils/text';
import type { ParsedRow } from './RouteFileParser';

export interface StopDraft {
  sequence: number;
  /** true quando o número da parada veio do arquivo (ordem do hub conhecida). */
  numbered: boolean;
  base: ParsedRow;
  orderCodes: string[];
}

/**
 * Agrupa as ordens que pertencem à mesma parada (RF02).
 * Com número de parada, a parada é a informada pelo hub; linhas sem número
 * (ex.: "-" na exportação) são agrupadas por coordenadas + endereço e
 * numeradas depois da maior parada do arquivo.
 */
export class StopGrouper {
  group(rows: ParsedRow[]): StopDraft[] {
    const groups = new Map<string, StopDraft>();
    let nextUnnumbered = Math.max(0, ...rows.map((row) => row.sequence ?? 0)) + 1;

    rows.forEach((row, index) => {
      const code = row.orderCode || `PACOTE-${index + 1}`;
      const key = this.keyOf(row);
      const existing = groups.get(key);
      if (existing) {
        existing.orderCodes.push(code);
        return;
      }
      groups.set(key, {
        sequence: row.sequence ?? nextUnnumbered++,
        numbered: row.sequence !== undefined,
        base: row,
        orderCodes: [code],
      });
    });

    return [...groups.values()].sort((a, b) => a.sequence - b.sequence);
  }

  private keyOf(row: ParsedRow): string {
    if (row.sequence !== undefined) return `seq:${row.sequence}`;
    const { lat, lng } = row.location;
    return `geo:${lat.toFixed(5)}:${lng.toFixed(5)}:${normalizeKey(row.address)}`;
  }
}
