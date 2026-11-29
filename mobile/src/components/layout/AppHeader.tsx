import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, Text } from 'react-native-paper';
import { useAuth } from '@/contexts/AuthContext';
import { palette } from '@/theme';
import { firstName } from '@/utils/format';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface AppHeaderProps {
  title?: string;
  onMenuPress(): void;
}

export function AppHeader({ title, onMenuPress }: AppHeaderProps) {
  const { user, signOut } = useAuth();
  const [confirmVisible, setConfirmVisible] = useState(false);

  return (
    <>
      <Appbar.Header style={styles.bar}>
        <Appbar.Action icon="menu" color={palette.roadYellow} onPress={onMenuPress} accessibilityLabel="Abrir menu" />
        <Appbar.Content
          title={
            <View style={styles.titleBox}>
              <Text variant="titleMedium" style={styles.welcome} numberOfLines={1}>
                Bem-vindo, {firstName(user?.name)}
              </Text>
              {title ? (
                <Text variant="labelSmall" style={styles.subtitle} numberOfLines={1}>
                  {title}
                </Text>
              ) : null}
            </View>
          }
        />
        <Appbar.Action
          icon="logout"
          color={palette.white}
          onPress={() => setConfirmVisible(true)}
          accessibilityLabel="Sair"
        />
      </Appbar.Header>
      <ConfirmDialog
        visible={confirmVisible}
        title="Sair da conta"
        message="Você vai precisar entrar de novo para ver suas rotas."
        confirmLabel="Sair"
        onConfirm={signOut}
        onDismiss={() => setConfirmVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: palette.asphalt },
  titleBox: { alignItems: 'center' },
  welcome: { color: palette.white, fontWeight: '700' },
  subtitle: { color: palette.roadYellowSoft },
});
