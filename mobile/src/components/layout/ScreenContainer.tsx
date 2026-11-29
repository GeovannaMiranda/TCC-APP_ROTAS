import type { PropsWithChildren } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { globalStyles } from '@/theme';

interface ScreenContainerProps extends PropsWithChildren {
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ScreenContainer({ children, scroll = false, style }: ScreenContainerProps) {
  if (scroll) {
    return (
      <ScrollView
        style={globalStyles.screen}
        contentContainerStyle={[globalStyles.content, style]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    );
  }
  return <View style={[globalStyles.screen, globalStyles.content, style]}>{children}</View>;
}
