import { Stack, ThemeProvider, DefaultTheme } from 'expo-router';
import { Scene } from '../src/components/Scene';

// Transparent navigation theme so the sky and hills show through every screen.
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: 'transparent' } };

export default function Layout() {
  return (
    <ThemeProvider value={theme}>
      <Scene>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }} />
      </Scene>
    </ThemeProvider>
  );
}
