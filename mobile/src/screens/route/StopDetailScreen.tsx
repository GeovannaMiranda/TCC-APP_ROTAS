import { useRoute, type RouteProp } from '@react-navigation/native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import { EmptyState } from '@/components/common/EmptyState';
import { OrderBadge } from '@/components/common/OrderBadge';
import { StatusChip } from '@/components/common/StatusChip';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { CustomerResponseBanner } from '@/components/route/CustomerResponseBanner';
import { FailureReasonDialog } from '@/components/route/FailureReasonDialog';
import { NavigationButton } from '@/components/route/NavigationButton';
import { StopInfoList } from '@/components/route/StopInfoList';
import { useDeliveryRoute } from '@/contexts/DeliveryRouteContext';
import { isStopFinished } from '@/domain/stopStatus';
import { useStopActions } from '@/hooks/useStopActions';
import type { AppStackParamList } from '@/navigation/types';
import { globalStyles, palette, spacing } from '@/theme';

export function StopDetailScreen() {
  const { params } = useRoute<RouteProp<AppStackParamList, 'StopDetail'>>();
  const { currentRoute } = useDeliveryRoute();
  const actions = useStopActions();
  const [failureDialog, setFailureDialog] = useState(false);

  const stop = currentRoute?.stops.find((item) => item.id === params.stopId);
  if (!stop) return <EmptyState icon="map-marker-question-outline" title="Parada não encontrada" />;

  const locked = actions.readOnly || isStopFinished(stop) || actions.loading;

  return (
    <ScreenContainer scroll>
      <Card mode="elevated" style={globalStyles.card}>
        <Card.Content style={globalStyles.gapMd}>
          <View style={[globalStyles.row, globalStyles.gapMd]}>
            <OrderBadge order={stop.optimizedOrder} size="lg" />
            <View style={[globalStyles.flex, globalStyles.gapSm]}>
              <Text variant="titleLarge" style={globalStyles.strong}>
                Parada {stop.originalSequence}
              </Text>
              <StatusChip status={stop.status} />
            </View>
          </View>
          <Text variant="titleMedium">{stop.address}</Text>
          {!isStopFinished(stop) ? <CustomerResponseBanner response={stop.customerResponse} /> : null}
        </Card.Content>
      </Card>

      <Card mode="contained" style={globalStyles.card}>
        <Card.Content>
          <StopInfoList stop={stop} />
        </Card.Content>
      </Card>

      <View style={styles.actions}>
        <NavigationButton onSelect={(app) => actions.navigate(stop, app)} style={styles.half} />
        <Button mode="outlined" icon="phone" onPress={() => actions.call(stop)} disabled={!stop.phone} style={styles.half}>
          Ligar
        </Button>
        <Button
          mode="contained-tonal"
          icon="send"
          onPress={() => actions.notifyOnTheWay(stop)}
          disabled={locked || stop.status === 'on_the_way'}
          style={styles.full}
        >
          Avisar que estou a caminho
        </Button>
        <Button
          mode="contained"
          icon="check"
          buttonColor={palette.delivered}
          onPress={() => actions.markDelivered(stop)}
          disabled={locked}
          style={styles.half}
        >
          Entregue
        </Button>
        <Button
          mode="contained"
          icon="close"
          buttonColor={palette.failed}
          onPress={() => setFailureDialog(true)}
          disabled={locked}
          style={styles.half}
        >
          Não entregue
        </Button>
      </View>

      <FailureReasonDialog
        visible={failureDialog}
        onDismiss={() => setFailureDialog(false)}
        onConfirm={(reason) => actions.markFailed(stop, reason)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  half: { flexGrow: 1, flexBasis: '45%' },
  full: { flexBasis: '100%' },
});
