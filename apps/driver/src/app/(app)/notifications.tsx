import type { AppNotification } from '@aaml/shared';
import { Pressable, View } from 'react-native';
import { Banner, Button, Empty, Header, IconButton, IconCircle, Loading, Screen, Txt } from '@/components/ui';
import { timeAgo } from '@/lib/dates';
import { notificationLook, openNotificationTarget, useMarkRead, useNotificationList } from '@/lib/notifications';
import { colors, radius, space, shadow } from '@/lib/theme';

function Row({ item, onPress }: { item: AppNotification; onPress: () => void }) {
  const look = notificationLook(item.kind);
  const unread = !item.read_at;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${unread ? 'Unread. ' : ''}${item.title}. ${item.body}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        gap: space.md,
        padding: space.lg,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        opacity: pressed ? 0.85 : 1,
        ...shadow.card,
      })}>
      <IconCircle icon={look.icon} tone={look.tone} />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <Txt variant="bodyStrong" style={{ flex: 1 }}>
            {item.title}
          </Txt>
          {unread ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.brand }} /> : null}
        </View>
        <Txt variant="small" color={colors.ink}>
          {item.body}
        </Txt>
        <Txt variant="small">{timeAgo(item.created_at)}</Txt>
      </View>
    </Pressable>
  );
}

export default function Notifications() {
  const list = useNotificationList();
  const markRead = useMarkRead();
  const items = list.data?.pages.flatMap((page) => page.data) ?? [];
  const unread = list.data?.pages[0]?.meta.unread_count ?? 0;

  return (
    <Screen
      header={<Header title="Notifications" right={unread ? <IconButton icon="checkmark-done" label="Mark all as read" onPress={() => markRead.mutate(undefined)} /> : undefined} />}
      onRefresh={() => void list.refetch()}
      refreshing={list.isRefetching}>
      {list.isPending ? (
        <Loading />
      ) : list.isError ? (
        <Banner message="We couldn't load your notifications. Pull down to try again." />
      ) : items.length === 0 ? (
        <Empty icon="notifications-outline" title="Nothing yet" message="New jobs and changes from dispatch show up here." />
      ) : (
        items.map((item) => (
          <Row
            key={item.id}
            item={item}
            onPress={() => {
              if (!item.read_at) markRead.mutate([item.id]);
              openNotificationTarget(item);
            }}
          />
        ))
      )}
      {list.hasNextPage ? (
        <Button label="Show older" variant="secondary" loading={list.isFetchingNextPage} onPress={() => void list.fetchNextPage()} />
      ) : null}
    </Screen>
  );
}
