import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { es } from '@/strings/es';
import { colors } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const tab = (title: string, icon: IconName, iconOutline: IconName) => ({
  title,
  tabBarIcon: ({ color, focused }: { color: ColorValue; focused: boolean }) => (
    <Ionicons name={focused ? icon : iconOutline} size={24} color={typeof color === 'string' ? color : colors.textMuted} />
  ),
  tabBarAccessibilityLabel: title,
});

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, minHeight: 56 },
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      <Tabs.Screen name="home" options={tab(es.tabs.home, 'home', 'home-outline')} />
      <Tabs.Screen name="classes" options={tab(es.tabs.classes, 'calendar', 'calendar-outline')} />
      <Tabs.Screen name="bookings" options={tab(es.tabs.bookings, 'ticket', 'ticket-outline')} />
      <Tabs.Screen name="profile" options={tab(es.tabs.profile, 'person', 'person-outline')} />
    </Tabs>
  );
}
