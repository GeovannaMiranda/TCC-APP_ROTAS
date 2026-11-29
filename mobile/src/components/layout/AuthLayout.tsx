import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { globalStyles, palette, radius, spacing } from '@/theme';

interface AuthLayoutProps extends PropsWithChildren {
  title: string;
  subtitle: string;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={globalStyles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <Icon source="map-marker-path" size={44} color={palette.roadYellow} />
            <Text variant="headlineMedium" style={styles.brandName}>
              Routes
            </Text>
          </View>
          <View style={styles.panel}>
            <Text variant="titleLarge" style={globalStyles.strong}>
              {title}
            </Text>
            <Text variant="bodyMedium" style={globalStyles.muted}>
              {subtitle}
            </Text>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.asphalt },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.xl },
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  brandName: { color: palette.white, fontWeight: '800' },
  panel: { backgroundColor: palette.surface, borderRadius: radius.md, padding: spacing.lg, gap: spacing.md },
});
