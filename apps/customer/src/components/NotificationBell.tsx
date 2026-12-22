import { router } from 'expo-router';
import { View } from 'react-native';
import { IconButton } from '@/components/ui';
import { useUnreadCount } from '@/lib/notifications';
import { colors } from '@/lib/theme';

/** Opens the notification list. A red dot shows there is something unread. */
export function NotificationBell() {
  const unread = useUnreadCount();
  const count = unread.data ?? 0;

  return (
    <View>
      <IconButton
        icon="notifications-outline"
        label={count ? `Notifications, ${count} unread` : 'Notifications'}
        onPress={() => router.push('/notifications')}
      />
      {count ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 10,
            right: 12,
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: colors.brand,
            borderWidth: 2,
            borderColor: colors.surface,
          }}
        />
      ) : null}
    </View>
  );
}
