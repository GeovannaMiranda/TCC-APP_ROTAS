import { MD3LightTheme, useTheme } from 'react-native-paper';
import { palette } from './tokens';

export const theme = {
  ...MD3LightTheme,
  roundness: 3,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.asphalt,
    onPrimary: palette.white,
    primaryContainer: '#D4DEE4',
    onPrimaryContainer: palette.asphalt,
    secondary: palette.roadYellow,
    onSecondary: palette.asphalt,
    secondaryContainer: palette.roadYellowSoft,
    onSecondaryContainer: palette.asphalt,
    background: palette.background,
    surface: palette.surface,
    outline: palette.outline,
    error: palette.failed,
  },
};

export type AppTheme = typeof theme;

export const useAppTheme = () => useTheme<AppTheme>();
