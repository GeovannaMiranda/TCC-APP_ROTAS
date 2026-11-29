import { StyleSheet, View } from 'react-native';
import { RouteSummaryCalculator } from '@/domain/RouteSummary';
import { useElapsedTime } from '@/hooks/useElapsedTime';
import { palette, spacing } from '@/theme';
import type { DeliveryRoute } from '@/types/domain';
import { formatElapsed } from '@/utils/format';
import { StatCard, type StatCardProps } from '../common/StatCard';

export function RouteStatsPanel({ route }: { route: DeliveryRoute | null }) {
  const summary = RouteSummaryCalculator.from(route);
  const elapsed = useElapsedTime(route?.startedAt, route?.finishedAt);

  const cards: StatCardProps[] = [
    { icon: 'package-variant-closed', label: 'Total de pacotes', value: summary.totalPackages },
    { icon: 'check-circle-outline', label: 'Entregues', value: summary.delivered, color: palette.delivered },
    { icon: 'truck-delivery-outline', label: 'A entregar', value: summary.toDeliver, color: palette.onTheWay },
    { icon: 'alert-circle-outline', label: 'Não entregues (recusa/ocorrência)', value: summary.failed, color: palette.failed },
    { icon: 'timer-outline', label: 'Tempo de rota', value: formatElapsed(elapsed) },
  ];

  return (
    <View style={styles.grid}>
      {cards.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, padding: spacing.sm },
});
