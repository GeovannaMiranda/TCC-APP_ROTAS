import { createDrawerNavigator } from '@react-navigation/drawer';
import type { ComponentType } from 'react';
import { Icon } from 'react-native-paper';
import { AppHeader } from '@/components/layout/AppHeader';
import { DrawerContent } from '@/components/layout/DrawerContent';
import { HomeScreen } from '@/screens/home/HomeScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { ActiveRoutesScreen, RouteHistoryScreen } from '@/screens/route/RouteCollectionScreens';
import { palette } from '@/theme';
import type { DrawerParamList } from './types';

const Drawer = createDrawerNavigator<DrawerParamList>();

const MENU: { name: keyof DrawerParamList; title: string; icon: string; component: ComponentType }[] = [
  { name: 'Home', title: 'Início', icon: 'map-outline', component: HomeScreen },
  { name: 'History', title: 'Histórico de rota', icon: 'history', component: RouteHistoryScreen },
  { name: 'Profile', title: 'Cadastro', icon: 'account-edit-outline', component: ProfileScreen },
  { name: 'ActiveRoutes', title: 'Rotas em atividade', icon: 'truck-delivery-outline', component: ActiveRoutesScreen },
];

export function AppDrawer() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        header: ({ navigation, options }) => (
          <AppHeader title={options.title} onMenuPress={() => navigation.toggleDrawer()} />
        ),
        drawerActiveTintColor: palette.asphalt,
        drawerActiveBackgroundColor: palette.roadYellowSoft,
      }}
    >
      {MENU.map(({ name, title, icon, component }) => (
        <Drawer.Screen
          key={name}
          name={name}
          component={component}
          options={{ title, drawerIcon: ({ color, size }) => <Icon source={icon} color={color} size={size} /> }}
        />
      ))}
    </Drawer.Navigator>
  );
}
