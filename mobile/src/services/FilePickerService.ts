import * as DocumentPicker from 'expo-document-picker';

export interface PickedFile {
  name: string;
  mimeType: string;
  base64: string;
}

interface SpreadsheetType {
  extension: string;
  mimeType: string;
  knownMimeTypes: string[];
}

const SPREADSHEET_TYPES: SpreadsheetType[] = [
  {
    extension: 'xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    knownMimeTypes: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  },
  {
    extension: 'csv',
    mimeType: 'text/csv',
    knownMimeTypes: ['text/csv', 'text/comma-separated-values', 'application/csv', 'text/plain'],
  },
];

const GENERIC_MIME = 'application/octet-stream';

export class FilePickerService {
  async pick(): Promise<PickedFile | null> {
    let result: DocumentPicker.DocumentPickerResult;
    try {
      result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`Não foi possível abrir o seletor de arquivos. Detalhe: ${detail}`);
    }
    if (result.canceled || !result.assets?.length) return null;

    const [asset] = result.assets;
    const base64 = await this.readAsBase64(asset.uri);
    if (!base64) throw new Error('O arquivo escolhido está vazio.');

    const type = this.byExtension(asset.name) ?? this.byMimeType(asset.mimeType);
    return {
      base64,
      name: type ? this.withExtension(asset.name, type.extension) : asset.name,
      mimeType: type?.mimeType ?? asset.mimeType ?? GENERIC_MIME,
    };
  }

  private readAsBase64(uri: string): Promise<string> {
    const failure = new Error('Não foi possível ler o arquivo escolhido. Tente escolher de novo.');
    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.responseType = 'blob';
      request.onerror = () => reject(failure);
      request.onload = () => {
        const reader = new FileReader();
        reader.onerror = () => reject(failure);
        reader.onloadend = () => resolve(String(reader.result ?? '').split(',')[1] ?? '');
        reader.readAsDataURL(request.response as Blob);
      };
      request.open('GET', uri);
      request.send();
    });
  }

  private byExtension(name: string): SpreadsheetType | undefined {
    const extension = name.includes('.') ? name.split('.').pop()?.toLowerCase() : undefined;
    return SPREADSHEET_TYPES.find((type) => type.extension === extension);
  }

  private byMimeType(mimeType?: string): SpreadsheetType | undefined {
    return SPREADSHEET_TYPES.find((type) => mimeType && type.knownMimeTypes.includes(mimeType));
  }

  private withExtension(name: string, extension: string): string {
    return name.toLowerCase().endsWith(`.${extension}`) ? name : `${name}.${extension}`;
  }
}
