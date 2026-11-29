import { DrawerContentScrollView, DrawerItemList, type DrawerContentComponentProps } from '@react-navigation/drawer';
import { StyleSheet, View } from 'react-native';
import { Avatar, Text } from 'react-native-paper';
import { useAuth } from '@/contexts/AuthContext';
import { palette, spacing } from '@/theme';

export function DrawerContent(props: DrawerContentComponentProps) {
  const { user } = useAuth();
  const initials = (user?.name ?? '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.container}>
      <View style={styles.profile}>
        <Avatar.Text size={52} label={initials} style={styles.avatar} color={palette.asphalt} />
        <Text variant="titleMedium" style={styles.name}>
          {user?.name}
        </Text>
        {user?.vehicle ? (
          <Text variant="bodySmall" style={styles.detail}>
            {user.vehicle}
          </Text>
        ) : null}
      </View>
      <DrawerItemList {...props} />
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 0 },
  profile: { backgroundColor: palette.asphalt, padding: spacing.lg, paddingTop: spacing.xl * 2, gap: spacing.xs, marginBottom: spacing.sm },
  avatar: { backgroundColor: palette.roadYellow },
  name: { color: palette.white, fontWeight: '700', marginTop: spacing.sm },
  detail: { color: palette.roadYellowSoft },
});
