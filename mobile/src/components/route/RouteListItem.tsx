import { StyleSheet, View } from 'react-native';
import { Card, ProgressBar, Text } from 'react-native-paper';
import { RouteSummaryCalculator } from '@/domain/RouteSummary';
import { globalStyles, palette, spacing } from '@/theme';
import type { DeliveryRoute } from '@/types/domain';
import { formatDateTime, formatKm, pluralize } from '@/utils/format';

interface RouteListItemProps {
  route: DeliveryRoute;
  onPress(route: DeliveryRoute): void;
}

export function RouteListItem({ route, onPress }: RouteListItemProps) {
  const summary = RouteSummaryCalculator.from(route);
  const endedAt = route.finishedAt ? ` até ${formatDateTime(route.finishedAt)}` : '';

  return (
    <Card mode="elevated" style={globalStyles.card} onPress={() => onPress(route)}>
      <Card.Title
        title={route.name}
        titleVariant="titleMedium"
        subtitle={`${formatDateTime(route.startedAt)}${endedAt}`}
      />
      <Card.Content style={globalStyles.gapSm}>
        <ProgressBar progress={summary.progress} color={palette.delivered} style={styles.progress} />
        <View style={globalStyles.rowBetween}>
          <Text variant="bodySmall">
            {summary.delivered}/{summary.totalPackages} entregues · {pluralize(summary.totalStops, 'parada', 'paradas')}
          </Text>
          <Text variant="bodySmall" style={globalStyles.muted}>
            {formatKm(route.comparison.optimized.distanceKm)}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  progress: { height: 6, borderRadius: 3, marginTop: spacing.xs },
});
