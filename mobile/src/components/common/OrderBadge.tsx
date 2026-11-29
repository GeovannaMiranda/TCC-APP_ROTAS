import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { palette, radius } from '@/theme';

interface OrderBadgeProps {
  order: number;
  size?: 'md' | 'lg';
}

export function OrderBadge({ order, size = 'md' }: OrderBadgeProps) {
  const large = size === 'lg';
  return (
    <View style={[styles.badge, large && styles.large]} accessibilityLabel={`Ordem ${order}`}>
      <Text variant={large ? 'headlineSmall' : 'titleMedium'} style={styles.text}>
        {order}º
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: 48,
    height: 48,
    paddingHorizontal: 6,
    borderRadius: radius.sm,
    backgroundColor: palette.roadYellow,
    borderWidth: 2,
    borderColor: palette.asphalt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  large: { minWidth: 64, height: 64 },
  text: { color: palette.asphalt, fontWeight: '800' },
});
