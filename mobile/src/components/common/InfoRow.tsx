import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { palette, spacing } from '@/theme';

interface InfoRowProps {
  icon: string;
  label: string;
  value?: string | number | null;
}

export function InfoRow({ icon, label, value }: InfoRowProps) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <View style={styles.row}>
      <Icon source={icon} size={18} color={palette.textMuted} />
      <Text variant="bodySmall" style={styles.label}>
        {label}
      </Text>
      <Text variant="bodyMedium" style={styles.value} selectable>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, paddingVertical: 2 },
  label: { width: 96, color: palette.textMuted, paddingTop: 2 },
  value: { flex: 1 },
});
