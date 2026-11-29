import { StyleSheet } from 'react-native';
import { ActivityIndicator, Modal, Portal, Text } from 'react-native-paper';
import { palette, radius, spacing } from '@/theme';

export function LoadingOverlay({ visible, message }: { visible: boolean; message: string }) {
  return (
    <Portal>
      <Modal visible={visible} dismissable={false} contentContainerStyle={styles.box}>
        <ActivityIndicator size="large" />
        <Text variant="bodyMedium" style={styles.text}>
          {message}
        </Text>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  box: {
    alignSelf: 'center',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: palette.surface,
    maxWidth: 280,
  },
  text: { textAlign: 'center' },
});
