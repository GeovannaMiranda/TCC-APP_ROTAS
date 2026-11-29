import { useNavigation } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { Button, SegmentedButtons } from 'react-native-paper';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { RouteComparisonCard } from '@/components/route/RouteComparisonCard';
import { StopCard } from '@/components/route/StopCard';
import { useDeliveryRoute } from '@/contexts/DeliveryRouteContext';
import { STOP_FILTERS, type StopFilter } from '@/domain/stopStatus';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { useStopActions } from '@/hooks/useStopActions';
import { locationService } from '@/services';
import { globalStyles } from '@/theme';
import type { Stop } from '@/types/domain';

export function RouteStopsScreen() {
  const navigation = useNavigation();
  const { currentRoute, reoptimize, finish } = useDeliveryRoute();
  const stopActions = useStopActions();
  const { loading, run } = useAsyncAction();
  const [filter, setFilter] = useState<StopFilter>('all');
  const [confirmFinish, setConfirmFinish] = useState(false);

  const visibleStops = useMemo(() => {
    const matches = STOP_FILTERS.find((option) => option.value === filter)?.matches ?? (() => true);
    return (currentRoute?.stops ?? []).filter(matches);
  }, [currentRoute?.stops, filter]);

  const openStop = useCallback((stop: Stop) => navigation.navigate('StopDetail', { stopId: stop.id }), [navigation]);

  const reoptimizeFromHere = () =>
    run(async () => reoptimize(await locationService.getCurrent()), 'Paradas pendentes reordenadas a partir da sua posição.');

  const finishRoute = () =>
    run(async () => {
      await finish();
      navigation.goBack();
    }, 'Rota finalizada. Ela está no histórico.');

  if (!currentRoute) {
    return <EmptyState icon="map-search-outline" title="Nenhuma rota aberta" description="Importe uma rota na tela inicial." />;
  }

  const header = (
    <View style={globalStyles.gapSm}>
      <RouteComparisonCard comparison={currentRoute.comparison} />
      {!stopActions.readOnly ? (
        <View style={[globalStyles.row, globalStyles.gapSm]}>
          <Button mode="outlined" icon="crosshairs-gps" onPress={reoptimizeFromHere} loading={loading} disabled={loading} style={globalStyles.flex}>
            Reordenar daqui
          </Button>
          <Button mode="contained-tonal" icon="flag-checkered" onPress={() => setConfirmFinish(true)} style={globalStyles.flex}>
            Finalizar rota
          </Button>
        </View>
      ) : null}
      <SegmentedButtons
        density="small"
        value={filter}
        onValueChange={(value) => setFilter(value as StopFilter)}
        buttons={STOP_FILTERS.map(({ value, label }) => ({ value, label }))}
      />
    </View>
  );

  return (
    <>
      <FlatList
        style={globalStyles.screen}
        contentContainerStyle={globalStyles.content}
        data={visibleStops}
        keyExtractor={(stop) => stop.id}
        ListHeaderComponent={header}
        ListEmptyComponent={<EmptyState icon="check-all" title="Nenhuma parada neste filtro" />}
        renderItem={({ item }) => (
          <StopCard
            stop={item}
            readOnly={stopActions.readOnly}
            onPress={openStop}
            onOnTheWay={stopActions.notifyOnTheWay}
            onCall={stopActions.call}
          />
        )}
      />
      <ConfirmDialog
        visible={confirmFinish}
        title="Finalizar rota"
        message="A rota vai para o histórico e não poderá mais ser alterada."
        confirmLabel="Finalizar"
        onConfirm={finishRoute}
        onDismiss={() => setConfirmFinish(false)}
      />
    </>
  );
}
