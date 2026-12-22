import { useQueryClient } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { openNotificationTarget } from '@/lib/notifications';
import { registerForPush, usePushHandlers } from '@/lib/push';
import { colors } from '@/lib/theme';

export const unstable_settings = { anchor: '(tabs)' };

/** Screens draw their own headers (Header in components/ui). */
export default function AppLayout() {
  const queryClient = useQueryClient();

  // Re-register a phone that already allowed notifications. The first ask comes after a booking request (book.tsx).
  useEffect(() => {
    registerForPush(false).catch(() => undefined);
  }, []);

  usePushHandlers(
    (data) => {
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      if (data.booking_id) void queryClient.invalidateQueries({ queryKey: ['booking', data.booking_id] });
    },
    openNotificationTarget,
  );

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="book" options={{ presentation: 'modal' }} />
      <Stack.Screen name="bookings/[id]" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="account/edit" />
      <Stack.Screen name="account/password" />
    </Stack>
  );
}
