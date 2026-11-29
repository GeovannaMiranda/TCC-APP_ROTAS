import { StyleSheet } from 'react-native';
import { palette, radius, spacing } from './tokens';

export const globalStyles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  center: { alignItems: 'center', justifyContent: 'center' },
  gapSm: { gap: spacing.sm },
  gapMd: { gap: spacing.md },
  card: { borderRadius: radius.md, backgroundColor: palette.surface },
  muted: { color: palette.textMuted },
  strong: { fontWeight: '700' },
});
