import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { palette, spacing } from '@/theme';

interface EmptyStateProps {
  icon: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Icon source={icon} size={48} color={palette.textMuted} />
      <Text variant="titleMedium" style={styles.center}>
        {title}
      </Text>
      {description ? (
        <Text variant="bodyMedium" style={[styles.center, styles.muted]}>
          {description}
        </Text>
      ) : null}
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm },
  center: { textAlign: 'center' },
  muted: { color: palette.textMuted },
});
