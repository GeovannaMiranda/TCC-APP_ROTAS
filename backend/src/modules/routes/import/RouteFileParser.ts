import { AppError } from '../../../shared/errors/AppError';
import { isValidCoordinate, type GeoPoint } from '../../../shared/geo';
import { parseDecimal, parseInteger, toText } from '../../../shared/utils/text';
import { ColumnMapper, type ColumnMap, type RouteField } from './ColumnMapper';
import { SpreadsheetReader, type RawRow } from './SpreadsheetReader';

export interface ParsedRow {
  sequence?: number;
  address: string;
  neighborhood: string;
  city: string;
  zipCode: string;
  location: GeoPoint;
  orderCode: string;
  recipient: string;
  phone: string;
  complement: string;
  notes: string;
}

export interface ParseResult {
  rows: ParsedRow[];
  skipped: number;
}

export class RouteFileParser {
  constructor(
    private readonly reader = new SpreadsheetReader(),
    private readonly mapper = new ColumnMapper(),
  ) {}

  async parse(buffer: Buffer): Promise<ParseResult> {
    const raw = await this.reader.read(buffer);
    if (!raw.length) throw AppError.unprocessable('A planilha não possui linhas de entrega.');

    const columns = this.mapper.map(Object.keys(raw[0]));
    const rows = raw.map((line) => this.toRow(line, columns)).filter((row): row is ParsedRow => row !== null);
    if (!rows.length) throw AppError.unprocessable('Nenhuma linha possui latitude e longitude válidas.');

    return { rows, skipped: raw.length - rows.length };
  }

  private toRow(line: RawRow, columns: ColumnMap): ParsedRow | null {
    const read = (field: RouteField): string => {
      const column = columns[field];
      return column ? toText(line[column]) : '';
    };

    const lat = parseDecimal(read('latitude'));
    const lng = parseDecimal(read('longitude'));
    if (!isValidCoordinate(lat, lng)) return null;

    return {
      sequence: parseInteger(read('sequence')),
      address: [read('address'), read('streetNumber')].filter(Boolean).join(', '),
      neighborhood: read('neighborhood'),
      city: read('city'),
      zipCode: read('zipCode'),
      location: { lat: lat as number, lng: lng as number },
      orderCode: read('orderCode'),
      recipient: read('recipient'),
      phone: read('phone'),
      complement: read('complement'),
      notes: read('notes'),
    };
  }
}
