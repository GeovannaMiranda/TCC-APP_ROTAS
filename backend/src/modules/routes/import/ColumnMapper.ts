import { AppError } from '../../../shared/errors/AppError';
import { normalizeKey } from '../../../shared/utils/text';

export type RouteField =
  | 'sequence' | 'address' | 'streetNumber' | 'neighborhood' | 'city' | 'zipCode'
  | 'latitude' | 'longitude' | 'orderCode' | 'recipient' | 'phone' | 'complement' | 'notes';

export type ColumnMap = Partial<Record<RouteField, string>>;

const ALIASES: Record<RouteField, string[]> = {
  sequence: ['stop', 'parada', 'stopnumber', 'numeroparada', 'nparada', 'sequenciaparada', 'sequencia', 'seq', 'sequence', 'ordem'],
  address: ['endereco', 'address', 'destinationaddress', 'enderecocompleto', 'logradouro', 'rua'],
  streetNumber: ['numero', 'number', 'num'],
  neighborhood: ['bairro', 'neighborhood', 'district'],
  city: ['cidade', 'city', 'municipio'],
  zipCode: ['cep', 'zipcodepostalcode', 'zipcode', 'postalcode', 'zip'],
  latitude: ['latitude', 'lat'],
  longitude: ['longitude', 'lng', 'lon', 'long'],
  orderCode: ['spxtn', 'tracking', 'trackingnumber', 'pedido', 'order', 'orderid', 'idpedido', 'codigo', 'pacote', 'codigopacote', 'encomenda'],
  recipient: ['destinatario', 'cliente', 'nome', 'nomecliente', 'recipient', 'customer'],
  phone: ['telefone', 'phone', 'celular', 'fone', 'contato', 'telefonecliente'],
  complement: ['complemento', 'complement'],
  notes: ['observacao', 'observacoes', 'obs', 'notes', 'referencia'],
};

const REQUIRED: Partial<Record<RouteField, string>> = {
  address: 'endereço',
  latitude: 'latitude',
  longitude: 'longitude',
};

export class ColumnMapper {
  map(headers: string[]): ColumnMap {
    const byKey = new Map(headers.map((header) => [normalizeKey(header), header]));
    const columns: ColumnMap = {};

    (Object.keys(ALIASES) as RouteField[]).forEach((field) => {
      const alias = ALIASES[field].find((candidate) => byKey.has(candidate));
      if (alias) columns[field] = byKey.get(alias);
    });

    const missing = (Object.keys(REQUIRED) as RouteField[]).filter((field) => !columns[field]);
    if (missing.length) {
      throw AppError.unprocessable(
        `Colunas obrigatórias não encontradas: ${missing.map((field) => REQUIRED[field]).join(', ')}.`,
        { columnsFound: headers },
      );
    }
    return columns;
  }
}
