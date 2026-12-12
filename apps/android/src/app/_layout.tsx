import { useEffect } from 'react';
import { ActivityIndicator, useColorScheme, View } from 'react-native';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router, usePathname } from 'expo-router';

import { QueryProvider } from '@/providers/QueryProvider';
import { useAuth } from '@/store/auth';

/** Root layout: session hydration, theme and server-state provider. */
export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { token, ready, load } = useAuth();
  const pathname = usePathname();

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (ready && !token && pathname !== '/onboarding') {
      router.replace('/onboarding');
    }
  }, [ready, token, pathname]);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <QueryProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ title: 'Get started', headerBackVisible: false }} />
          <Stack.Screen name="syllabus" options={{ title: 'Syllabus Manager' }} />
          <Stack.Screen name="challenge" options={{ title: 'Challenge of the Week' }} />
          <Stack.Screen name="analytics" options={{ title: 'Knowledge Analytics' }} />
          <Stack.Screen name="lesson/[topicId]" options={{ title: 'Lesson' }} />
          <Stack.Screen name="quiz/[assessmentId]" options={{ title: 'Assessment' }} />
        </Stack>
      </QueryProvider>
    </ThemeProvider>
  );
}
