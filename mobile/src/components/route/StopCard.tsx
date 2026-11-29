import { memo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, IconButton, Text } from 'react-native-paper';
import { isStopFinished } from '@/domain/stopStatus';
import { globalStyles, palette, spacing } from '@/theme';
import type { Stop } from '@/types/domain';
import { pluralize } from '@/utils/format';
import { OrderBadge } from '../common/OrderBadge';
import { StatusChip } from '../common/StatusChip';
import { CustomerResponseBanner } from './CustomerResponseBanner';
import { StopInfoList } from './StopInfoList';

interface StopCardProps {
  stop: Stop;
  readOnly?: boolean;
  onPress(stop: Stop): void;
  onOnTheWay(stop: Stop): void;
  onCall(stop: Stop): void;
}

export const StopCard = memo(function StopCard({ stop, readOnly, onPress, onOnTheWay, onCall }: StopCardProps) {
  const [expanded, setExpanded] = useState(false);
  const finished = isStopFinished(stop);

  return (
    <Card mode="elevated" style={[globalStyles.card, finished && styles.finished]} onPress={() => onPress(stop)}>
      <Card.Content style={globalStyles.gapSm}>
        <View style={styles.header}>
          <OrderBadge order={stop.optimizedOrder} />
          <View style={globalStyles.flex}>
            <Text variant="titleMedium" style={globalStyles.strong}>
              Parada {stop.originalSequence}
            </Text>
            <Text variant="bodySmall" style={globalStyles.muted}>
              {pluralize(stop.orders.length, 'pacote', 'pacotes')}
            </Text>
          </View>
          <IconButton
            icon={expanded ? 'minus' : 'plus'}
            mode="outlined"
            size={18}
            onPress={() => setExpanded((value) => !value)}
            accessibilityLabel={expanded ? 'Ocultar informações' : 'Ver mais informações'}
          />
        </View>

        <Text variant="bodyLarge" style={styles.address}>
          {stop.address}
        </Text>
        <StatusChip status={stop.status} />
        {!finished ? <CustomerResponseBanner response={stop.customerResponse} /> : null}

        {expanded ? <StopInfoList stop={stop} /> : null}

        <View style={styles.footer}>
          <Button
            mode="contained"
            icon="send"
            onPress={() => onOnTheWay(stop)}
            disabled={readOnly || finished || stop.status === 'on_the_way'}
          >
            À caminho
          </Button>
          <IconButton
            icon="phone"
            mode="contained"
            containerColor={palette.delivered}
            iconColor={palette.white}
            onPress={() => onCall(stop)}
            disabled={!stop.phone}
            accessibilityLabel="Ligar para o cliente"
          />
        </View>
      </Card.Content>
    </Card>
  );
});

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  address: { fontWeight: '600' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xs },
  finished: { opacity: 0.7 },
});
