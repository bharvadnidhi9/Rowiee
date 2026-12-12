import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

/** Root layout: theme provider plus the app-wide stack. */
export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ title: 'Onboarding' }} />
        <Stack.Screen name="syllabus" options={{ title: 'Syllabus Manager' }} />
        <Stack.Screen name="challenge" options={{ title: 'Challenge of the Week' }} />
        <Stack.Screen name="analytics" options={{ title: 'Knowledge Analytics' }} />
      </Stack>
    </ThemeProvider>
  );
}
