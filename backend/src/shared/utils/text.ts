export function normalizeKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function toText(value: unknown): string {
  return value === null || value === undefined ? '' : String(value).trim();
}

export function parseDecimal(value: unknown): number | undefined {
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
  const text = toText(value).replace(/\s/g, '');
  if (!text) return undefined;
  const normalized = text.includes(',') && !text.includes('.') ? text.replace(',', '.') : text;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parseInteger(value: unknown): number | undefined {
  const match = toText(value).match(/\d+/);
  return match ? Number(match[0]) : undefined;
}

export const round = (value: number, decimals: number): number => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};
