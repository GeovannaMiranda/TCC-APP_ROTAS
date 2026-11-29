import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TrackingLinkDialog } from '@/components/route/TrackingLinkDialog';
import { DeliveryRouteProvider } from '@/contexts/DeliveryRouteContext';
import { RouteStopsScreen } from '@/screens/route/RouteStopsScreen';
import { StopDetailScreen } from '@/screens/route/StopDetailScreen';
import { palette } from '@/theme';
import { AppDrawer } from './AppDrawer';
import type { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppNavigator() {
  return (
    <DeliveryRouteProvider>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: palette.asphalt },
          headerTintColor: palette.white,
        }}
      >
        <Stack.Screen name="Main" component={AppDrawer} options={{ headerShown: false }} />
        <Stack.Screen name="RouteStops" component={RouteStopsScreen} options={{ title: 'Paradas da rota' }} />
        <Stack.Screen name="StopDetail" component={StopDetailScreen} options={{ title: 'Detalhes da parada' }} />
      </Stack.Navigator>
      <TrackingLinkDialog />
    </DeliveryRouteProvider>
  );
}
