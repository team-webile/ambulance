import { useInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { BookingCard } from '@/components/BookingCard';
import { Banner, Button, Empty, Loading, PageTitle, Screen, Segmented } from '@/components/ui';
import { api } from '@/lib/api';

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
    <Screen tabBar onRefresh={() => void query.refetch()} refreshing={query.isRefetching}>
      <PageTitle title="Bookings" />
      <Segmented
        options={[
          { value: 'active', label: 'Upcoming' },
          { value: 'past', label: 'Past' },
        ]}
        value={scope}
        onChange={setScope}
      />
      {query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <Banner message="We couldn't load your bookings. Pull down to try again." />
      ) : bookings.length === 0 ? (
        <Empty
          icon={scope === 'active' ? 'calendar-outline' : 'time-outline'}
          title={scope === 'active' ? 'No upcoming bookings' : 'No past bookings'}
          message={scope === 'active' ? 'Book from the Home tab and it shows up here.' : 'Finished and cancelled bookings show up here.'}
        />
      ) : (
        bookings.map((booking) => <BookingCard key={booking.id} booking={booking} />)
      )}
      {query.hasNextPage ? (
        <Button label="Show more" variant="secondary" loading={query.isFetchingNextPage} onPress={() => void query.fetchNextPage()} />
      ) : null}
    </Screen>
  );
}
