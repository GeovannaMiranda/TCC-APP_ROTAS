import { StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';
import { STOP_STATUS_META } from '@/domain/stopStatus';
import type { StopStatus } from '@/types/domain';

export function StatusChip({ status }: { status: StopStatus }) {
  const meta = STOP_STATUS_META[status];
  return (
    <Chip
      compact
      icon={meta.icon}
      style={[styles.chip, { backgroundColor: meta.color }]}
      textStyle={{ color: meta.onColor }}
      selectedColor={meta.onColor}
    >
      {meta.label}
    </Chip>
  );
}

const styles = StyleSheet.create({
  chip: { alignSelf: 'flex-start' },
});
