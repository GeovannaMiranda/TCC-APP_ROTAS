import { StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { globalStyles, palette, spacing } from '@/theme';
import type { RouteComparison, SequenceMetrics } from '@/types/domain';
import { formatKm, formatMinutes, formatPercent } from '@/utils/format';

const describe = ({ distanceKm, durationMin }: SequenceMetrics) => `${formatKm(distanceKm)} · ${formatMinutes(durationMin)}`;

export function RouteComparisonCard({ comparison }: { comparison: RouteComparison }) {
  const gainColor = comparison.distanceGainKm > 0 ? palette.delivered : palette.textMuted;
  const source =
    comparison.matrixSource === 'osrm'
      ? 'Estimativa por vias (OSRM/OpenStreetMap), sem trânsito.'
      : 'OSRM indisponível: estimativa por linha reta corrigida.';

  return (
    <Card mode="contained" style={styles.card}>
      <Card.Content style={globalStyles.gapSm}>
        <View style={globalStyles.rowBetween}>
          <Text variant="bodyMedium">Sequência do hub</Text>
          <Text variant="bodyMedium">{describe(comparison.hub)}</Text>
        </View>
        <View style={globalStyles.rowBetween}>
          <Text variant="bodyMedium" style={globalStyles.strong}>
            Sequência otimizada
          </Text>
          <Text variant="bodyMedium" style={globalStyles.strong}>
            {describe(comparison.optimized)}
          </Text>
        </View>
        <Text variant="titleSmall" style={{ color: gainColor }}>
          Diferença: {formatKm(comparison.distanceGainKm)} ({formatPercent(comparison.distanceGainPct)}) e{' '}
          {formatMinutes(comparison.durationGainMin)}
        </Text>
        <Text variant="bodySmall" style={globalStyles.muted}>
          {source}
        </Text>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: palette.roadYellowSoft, marginBottom: spacing.xs },
});
