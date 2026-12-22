import { useQueryClient } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { openNotificationTarget } from '@/lib/notifications';
import { registerForPush, usePushHandlers } from '@/lib/push';
import { colors } from '@/lib/theme';
import { useLocationSharing } from '@/lib/useLocationSharing';

export const unstable_settings = { anchor: '(tabs)' };

/** Every screen draws its own header (see Header in components/ui). */
export default function AppLayout() {
  // Shares location while on duty, faster on a job (lib/tracking).
  useLocationSharing();
  const queryClient = useQueryClient();

  // Drivers need to hear about new jobs, so ask straight away.
  useEffect(() => {
    registerForPush(true).catch(() => undefined);
  }, []);

  usePushHandlers(
    (data) => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      void queryClient.invalidateQueries({ queryKey: ['jobs'] });
      if (data.assignment_id) void queryClient.invalidateQueries({ queryKey: ['job', data.assignment_id] });
    },
    openNotificationTarget,
  );

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
