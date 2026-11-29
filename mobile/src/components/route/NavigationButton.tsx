import { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';
import { Button, Menu } from 'react-native-paper';
import type { NavigationApp } from '@/services/ContactService';

interface NavigationButtonProps {
  onSelect(app: NavigationApp): void;
  style?: StyleProp<ViewStyle>;
}

export function NavigationButton({ onSelect, style }: NavigationButtonProps) {
  const [open, setOpen] = useState(false);

  const choose = (app: NavigationApp) => {
    setOpen(false);
    onSelect(app);
  };

  return (
    <View style={style}>
      <Menu
        visible={open}
        onDismiss={() => setOpen(false)}
        anchorPosition="bottom"
        anchor={
          <Button mode="outlined" icon="navigation-variant-outline" onPress={() => setOpen(true)}>
            Navegar
          </Button>
        }
      >
        <Menu.Item leadingIcon="google-maps" title="Google Maps" onPress={() => choose('google')} />
        <Menu.Item leadingIcon="waze" title="Waze" onPress={() => choose('waze')} />
      </Menu>
    </View>
  );
}
