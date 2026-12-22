import type { AppNotification } from '@aaml/shared';
import { router } from 'expo-router';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { IconName } from '@/components/ui';
import type { Tone } from './theme';
import { api } from './api';

/** Unread count for the bell. Checked every minute, and refreshed when a push arrives. */
export function useUnreadCount() {
  return useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: async () => (await api.notifications.list(1)).meta.unread_count,
    refetchInterval: 60_000,
  });
}

export function useNotificationList() {
  return useInfiniteQuery({
    queryKey: ['notifications', 'list'],
    queryFn: ({ pageParam }) => api.notifications.list(pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined),
  });
}

export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids?: string[]) => api.notifications.markRead(ids),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

/** Icon and colour for each kind the API sends. */
export function notificationLook(kind: AppNotification['kind']): { icon: IconName; tone: Tone } {
  switch (kind) {
    case 'quote_ready':
      return { icon: 'pricetag-outline', tone: 'lavender' };
    case 'payment_received':
      return { icon: 'card-outline', tone: 'mint' };
    case 'crew_assigned':
    case 'new_job':
      return { icon: 'people-outline', tone: 'mint' };
    case 'crew_on_the_way':
    case 'crew_on_scene':
      return { icon: 'navigate-outline', tone: 'peach' };
    case 'booking_completed':
      return { icon: 'checkmark-done', tone: 'lime' };
    case 'booking_declined':
    case 'booking_cancelled':
    case 'job_cancelled':
    case 'job_removed':
      return { icon: 'close-circle-outline', tone: 'peach' };
    default:
      return { icon: 'notifications-outline', tone: 'lavender' };
  }
}

/** Where tapping a notification (in the list or a push) goes. */
export function openNotificationTarget(target: { booking_id?: number | null; assignment_id?: number | null }) {
  if (target.assignment_id) router.push({ pathname: '/job/[id]', params: { id: target.assignment_id } });
  else router.navigate('/jobs');
}
