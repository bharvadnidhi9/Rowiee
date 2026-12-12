import { Tabs } from 'expo-router';
import { Lucide } from '@react-native-vector-icons/lucide';
import { useColorScheme } from 'react-native';

import { palette } from '@/constants/theme';

/** Five primary destinations; the remaining screens live in the root stack. */
export default function TabsLayout() {
  const isDark = useColorScheme() === 'dark';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: isDark ? '#94A3B8' : palette.slate500,
        tabBarStyle: { backgroundColor: isDark ? '#1E293B' : palette.white },
        headerStyle: { backgroundColor: isDark ? '#1E293B' : palette.white },
        headerTintColor: isDark ? palette.slate50 : palette.slate900,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Lucide name="house" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="learning"
        options={{
          title: 'My Learning',
          tabBarIcon: ({ color, size }) => (
            <Lucide name="book-open" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="teacher"
        options={{
          title: 'AI Teacher',
          tabBarIcon: ({ color, size }) => (
            <Lucide name="message-circle" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="exams"
        options={{
          title: 'Exams',
          tabBarIcon: ({ color, size }) => (
            <Lucide name="clipboard-list" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Lucide name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
