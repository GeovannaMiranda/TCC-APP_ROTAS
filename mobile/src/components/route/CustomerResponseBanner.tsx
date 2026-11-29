import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { describeCustomerResponse } from '@/domain/customerResponse';
import { palette, radius, spacing } from '@/theme';
import type { CustomerResponse } from '@/types/domain';

export function CustomerResponseBanner({ response }: { response?: CustomerResponse }) {
  if (!response) return null;
  const { icon, title, text } = describeCustomerResponse(response);

  return (
    <View style={styles.banner}>
      <Icon source={icon} size={22} color={palette.asphalt} />
      <View style={styles.text}>
        <Text variant="labelLarge" style={styles.title}>
          {title}
        </Text>
        <Text variant="bodyMedium">{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: palette.roadYellowSoft,
    borderLeftWidth: 4,
    borderLeftColor: palette.roadYellow,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  text: { flex: 1 },
  title: { fontWeight: '700' },
});
