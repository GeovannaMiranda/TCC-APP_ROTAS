import { View } from 'react-native';
import { globalStyles } from '@/theme';
import type { Stop } from '@/types/domain';
import { pluralize } from '@/utils/format';
import { InfoRow } from '../common/InfoRow';

export function StopInfoList({ stop }: { stop: Stop }) {
  const rows = [
    { icon: 'account-outline', label: 'Destinatário', value: stop.recipientName },
    { icon: 'phone-outline', label: 'Telefone', value: stop.phone },
    { icon: 'home-city-outline', label: 'Bairro', value: stop.neighborhood },
    { icon: 'city-variant-outline', label: 'Cidade', value: stop.city },
    { icon: 'mailbox-outline', label: 'CEP', value: stop.zipCode },
    { icon: 'door', label: 'Complemento', value: stop.complement },
    { icon: 'note-text-outline', label: 'Observações', value: stop.notes },
    { icon: 'package-variant', label: 'Pacotes', value: pluralize(stop.orders.length, 'pacote', 'pacotes') },
    { icon: 'barcode', label: 'Pedidos', value: stop.orders.map((order) => order.code).join(', ') },
    { icon: 'alert-outline', label: 'Motivo', value: stop.failureReason },
  ];

  return (
    <View style={globalStyles.gapSm}>
      {rows.map((row) => (
        <InfoRow key={row.label} {...row} />
      ))}
    </View>
  );
}
