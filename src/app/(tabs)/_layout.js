import { Pressable } from 'react-native';
import { router, Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, fonts } from '../../theme';

const icon = (name) =>
  function TabIcon({ color, size }) {
    return <MaterialCommunityIcons name={name} color={color} size={size} />;
  };

function HelpButton() {
  return (
    <Pressable onPress={() => router.push('/help')} hitSlop={12} style={{ paddingHorizontal: 16 }} accessibilityLabel="Help and user guide">
      <MaterialCommunityIcons name="help-circle-outline" size={26} color="#fff" />
    </Pressable>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        headerTitleStyle: { fontFamily: fonts.bold },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 11 },
        sceneStyle: { backgroundColor: colors.background },
        headerRight: HelpButton,
      }}
    >
      <Tabs.Screen name="today" options={{ title: 'Today', headerTitle: 'Overtime Log', tabBarIcon: icon('clock-check-outline') }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarIcon: icon('calendar-month-outline') }} />
      <Tabs.Screen name="time-off" options={{ title: 'Time off', tabBarIcon: icon('beach') }} />
      <Tabs.Screen name="reports" options={{ title: 'Reports', tabBarIcon: icon('file-pdf-box') }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: icon('cog-outline') }} />
    </Tabs>
  );
}
