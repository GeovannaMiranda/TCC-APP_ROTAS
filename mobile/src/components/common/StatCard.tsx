import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, Surface, Text } from 'react-native-paper';
import { palette, radius, spacing } from '@/theme';

export interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  color?: string;
}

export const StatCard = memo(function StatCard({ icon, label, value, color = palette.asphalt }: StatCardProps) {
  return (
    <Surface style={styles.card} elevation={1}>
      <View style={styles.header}>
        <Icon source={icon} size={16} color={color} />
        <Text variant="labelSmall" style={styles.label} numberOfLines={2}>
          {label}
        </Text>
      </View>
      <Text variant="titleLarge" style={[styles.value, { color }]}>
        {value}
      </Text>
    </Surface>
  );
});

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexBasis: '30%',
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: palette.surface,
    gap: spacing.xs,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  label: { flex: 1, color: palette.textMuted },
  value: { fontWeight: '700' },
});
