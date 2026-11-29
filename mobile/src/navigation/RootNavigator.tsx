import { NavigationContainer } from '@react-navigation/native';
import { ActivityIndicator } from 'react-native-paper';
import { useAuth } from '@/contexts/AuthContext';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { globalStyles } from '@/theme';
import { AppNavigator } from './AppNavigator';
import { AuthNavigator } from './AuthNavigator';

export function RootNavigator() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <ScreenContainer style={globalStyles.center}>
        <ActivityIndicator size="large" />
      </ScreenContainer>
    );
  }

  return <NavigationContainer>{user ? <AppNavigator /> : <AuthNavigator />}</NavigationContainer>;
}
