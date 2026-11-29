import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import type { PickedFile } from '@/services';
import { globalStyles, palette, radius, spacing } from '@/theme';

interface FileImportFieldProps {
  file: PickedFile | null;
  picking?: boolean;
  importing?: boolean;
  onPick(): void;
  onImport(): void;
}

export function FileImportField({ file, picking, importing, onPick, onImport }: FileImportFieldProps) {
  return (
    <View style={globalStyles.gapSm}>
      <View style={styles.field}>
        <Icon source={file ? 'file-check-outline' : 'file-outline'} size={20} color={palette.textMuted} />
        <Text variant="bodyMedium" numberOfLines={1} style={[globalStyles.flex, !file && globalStyles.muted]}>
          {file?.name ?? 'Nenhum arquivo escolhido (.xlsx ou .csv)'}
        </Text>
      </View>
      <View style={styles.actions}>
        <Button mode="outlined" icon="paperclip" onPress={onPick} loading={picking} disabled={picking || importing} style={globalStyles.flex}>
          Escolher arquivo
        </Button>
        <Button mode="contained" icon="upload" onPress={onImport} loading={importing} disabled={!file || importing} style={globalStyles.flex}>
          Importar
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: palette.outline,
  },
  actions: { flexDirection: 'row', gap: spacing.sm },
});
