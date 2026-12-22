import { Stack } from 'expo-router';
import { colors } from '@/lib/theme';

export const unstable_settings = { anchor: 'welcome' };

/** Screens draw their own headers (Header in components/ui). */
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
