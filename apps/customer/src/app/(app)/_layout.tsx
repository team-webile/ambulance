import { Stack } from 'expo-router';
import { colors } from '@/lib/theme';

export const unstable_settings = { anchor: '(tabs)' };

/** Screens draw their own headers (Header in components/ui). */
export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="book" options={{ presentation: 'modal' }} />
      <Stack.Screen name="bookings/[id]" />
    </Stack>
  );
}
