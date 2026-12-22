import { useInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { BookingCard } from '@/components/BookingCard';
import { Banner, Button, Loading, Segmented, Small } from '@/components/ui';
import { api } from '@/lib/api';
import { colors, space } from '@/lib/theme';

type Scope = 'active' | 'past';

export default function Bookings() {
  const [scope, setScope] = useState<Scope>('active');
  const query = useInfiniteQuery({
    queryKey: ['bookings', scope, 'all'],
    queryFn: ({ pageParam }) => api.bookings.list(scope, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined),
  });
  const bookings = query.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: space.lg, gap: space.md, width: '100%', maxWidth: 672, alignSelf: 'center' }}
      data={bookings}
      keyExtractor={(booking) => String(booking.id)}
      renderItem={({ item }) => <BookingCard booking={item} />}
      refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={colors.brand} />}
      ListHeaderComponent={
        <View style={{ marginBottom: space.sm }}>
          <Segmented
            options={[
              { value: 'active', label: 'Upcoming' },
              { value: 'past', label: 'Past' },
            ]}
            value={scope}
            onChange={setScope}
          />
        </View>
      }
      ListEmptyComponent={
        query.isPending ? (
          <Loading />
        ) : query.isError ? (
          <Banner message="We couldn't load your bookings. Pull down to try again." />
        ) : (
          <Small>{scope === 'active' ? 'No upcoming bookings.' : 'No past bookings.'}</Small>
        )
      }
      ListFooterComponent={
        query.hasNextPage ? (
          <Button label="Show more" variant="secondary" loading={query.isFetchingNextPage} onPress={() => void query.fetchNextPage()} />
        ) : undefined
      }
    />
  );
}
