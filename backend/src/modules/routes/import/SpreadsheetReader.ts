import Papa from 'papaparse';
import { readSheet } from 'read-excel-file/node';
import { AppError } from '../../../shared/errors/AppError';
import { toText } from '../../../shared/utils/text';

export type RawRow = Record<string, unknown>;
type Table = unknown[][];

const XLSX_SIGNATURE = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const XLS_SIGNATURE = Buffer.from([0xd0, 0xcf, 0x11, 0xe0]);

export class SpreadsheetReader {
  async read(buffer: Buffer): Promise<RawRow[]> {
    const table = this.startsWith(buffer, XLSX_SIGNATURE) ? await this.readXlsx(buffer) : this.readCsv(buffer);
    return this.toObjects(table);
  }

  private async readXlsx(buffer: Buffer): Promise<Table> {
    try {
      return await readSheet(buffer);
    } catch {
      throw AppError.unprocessable('Não foi possível ler a planilha. Confira se o arquivo não está corrompido ou protegido por senha.');
    }
  }

  private readCsv(buffer: Buffer): Table {
    if (this.startsWith(buffer, XLS_SIGNATURE)) {
      throw AppError.unprocessable('Arquivos .xls (Excel antigo) não são aceitos. No Excel, use "Salvar como" e escolha .xlsx ou .csv.');
    }
    const text = this.decodeText(buffer);
    if (text.includes('\u0000')) {
      throw AppError.unprocessable('Arquivo não reconhecido. Envie a planilha da rota em .xlsx ou .csv.');
    }
    return Papa.parse<string[]>(text, { skipEmptyLines: 'greedy' }).data;
  }

  private decodeText(buffer: Buffer): string {
    let text: string;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    } catch {
      text = new TextDecoder('windows-1252').decode(buffer);
    }
    return text.replace(/^\uFEFF/, '');
  }

  private toObjects([header, ...rows]: Table): RawRow[] {
    if (!header) throw AppError.unprocessable('A planilha está vazia.');
    const columns = header.map((cell) => toText(cell));
    return rows.map((row) => Object.fromEntries(columns.map((column, index) => [column, row[index] ?? ''])));
  }

  private startsWith(buffer: Buffer, signature: Buffer): boolean {
    return buffer.subarray(0, signature.length).equals(signature);
  }
}
