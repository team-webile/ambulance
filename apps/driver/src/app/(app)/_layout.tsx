import { Stack } from 'expo-router';
import { colors } from '@/lib/theme';
import { useLocationSharing } from '@/lib/useLocationSharing';

export const unstable_settings = { anchor: '(tabs)' };

/** Every screen draws its own header (see Header in components/ui). */
export default function AppLayout() {
  // Shares location while on duty, faster on a job (lib/tracking).
  useLocationSharing();

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
