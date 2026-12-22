import { Stack } from 'expo-router';
import { colors } from '@/lib/theme';

export const unstable_settings = { anchor: '(tabs)' };

/** Every screen draws its own header (see Header in components/ui). */
export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
