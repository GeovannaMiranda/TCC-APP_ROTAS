import { useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, Button, Surface } from 'react-native-paper';
import { LoadingOverlay } from '@/components/common/LoadingOverlay';
import { RouteMap } from '@/components/map/RouteMap';
import { CriterionSelector } from '@/components/route/CriterionSelector';
import { FileImportField } from '@/components/route/FileImportField';
import { RouteStatsPanel } from '@/components/route/RouteStatsPanel';
import { useDeliveryRoute } from '@/contexts/DeliveryRouteContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { filePickerService, type PickedFile } from '@/services';
import { globalStyles, palette, radius, spacing } from '@/theme';
import type { OptimizationCriterion, Stop } from '@/types/domain';

export function HomeScreen() {
  const navigation = useNavigation();
  const { currentRoute, importFile } = useDeliveryRoute();
  const { location, error: locationError, refresh: refreshLocation } = useCurrentLocation();
  const picker = useAsyncAction();
  const importer = useAsyncAction();
  const [file, setFile] = useState<PickedFile | null>(null);
  const [criterion, setCriterion] = useState<OptimizationCriterion>('distance');

  const pickFile = () =>
    picker.run(async () => {
      const picked = await filePickerService.pick();
      if (picked) setFile(picked);
    });

  const importRoute = () =>
    importer.run(async () => {
      if (!file) return;
      const origin = location ?? (await refreshLocation());
      if (!origin) throw new Error('Não foi possível obter sua localização. Ative o GPS e tente de novo.');
      await importFile(file, origin, criterion);
      setFile(null);
    }, 'Rota importada e reordenada.');

  const openStop = useCallback((stop: Stop) => navigation.navigate('StopDetail', { stopId: stop.id }), [navigation]);

  return (
    <View style={globalStyles.screen}>
      <RouteStatsPanel route={currentRoute} />

      <Banner
        visible={Boolean(locationError)}
        icon="crosshairs-off"
        actions={[{ label: 'Tentar de novo', onPress: () => void refreshLocation() }]}
      >
        {locationError}
      </Banner>

      <View style={styles.map}>
        <RouteMap userLocation={location} route={currentRoute} onStopPress={openStop} />
      </View>

      <Surface style={styles.panel} elevation={3}>
        <CriterionSelector value={criterion} onChange={setCriterion} />
        <FileImportField
          file={file}
          picking={picker.loading}
          importing={importer.loading}
          onPick={pickFile}
          onImport={importRoute}
        />
        {currentRoute ? (
          <Button mode="outlined" icon="format-list-numbered" onPress={() => navigation.navigate('RouteStops')}>
            Ver lista de paradas ({currentRoute.stops.length})
          </Button>
        ) : null}
      </Surface>

      <LoadingOverlay visible={importer.loading} message="Calculando distâncias e reordenando as paradas…" />
    </View>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1, marginHorizontal: spacing.sm, borderRadius: radius.md, overflow: 'hidden' },
  panel: {
    margin: spacing.sm,
    padding: spacing.md,
    gap: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: palette.surface,
  },
});
