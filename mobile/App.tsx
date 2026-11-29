import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/contexts/AuthContext';
import { FeedbackProvider } from '@/contexts/FeedbackContext';
import { RootNavigator } from '@/navigation/RootNavigator';
import { globalStyles, theme } from '@/theme';

export default function App() {
  return (
    <GestureHandlerRootView style={globalStyles.flex}>
      <SafeAreaProvider>
        <PaperProvider theme={theme}>
          <FeedbackProvider>
            <AuthProvider>
              <StatusBar style="light" />
              <RootNavigator />
            </AuthProvider>
          </FeedbackProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
