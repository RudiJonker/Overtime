import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold } from '@expo-google-fonts/nunito';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StoreProvider, useStore } from '../store';
import { colors, fonts } from '../theme';

SplashScreen.preventAutoHideAsync();

function Navigator() {
  const { ready } = useStore();
  const [fontsReady] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, ...MaterialCommunityIcons.font });
  const loaded = ready && fontsReady;
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);
  if (!loaded) return null;
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        headerTitleStyle: { fontFamily: fonts.bold },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="day/[date]" options={{ title: 'Day' }} />
      <Stack.Screen name="time-off/edit" options={{ title: 'Time off' }} />
      <Stack.Screen name="help" options={{ title: 'Help & user guide' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Navigator />
    </StoreProvider>
  );
}
