import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { BookingCard } from '@/components/BookingCard';
import { EmergencyNote } from '@/components/EmergencyNote';
import { NotificationBell } from '@/components/NotificationBell';
import { Avatar, Banner, Empty, IconCircle, type IconName, Loading, Screen, SectionTitle, TextAction, Txt } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { greeting } from '@/lib/dates';
import { colors, radius, space, tiles, type Tone } from '@/lib/theme';

function BookTile({ icon, tone, title, label, onPress }: { icon: IconName; tone: Tone; title: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Book ${title.toLowerCase()}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 168,
        borderRadius: radius.lg,
        padding: space.lg,
        justifyContent: 'space-between',
        backgroundColor: tiles[tone].background,
        opacity: pressed ? 0.85 : 1,
      })}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <IconCircle icon={icon} background={colors.surface} color={tiles[tone].icon} />
        <IconCircle icon="arrow-forward" size={32} background={colors.ink} color={colors.onInk} />
      </View>
      <View>
        <Txt variant="heading">{title}</Txt>
        <Txt variant="small" color={colors.ink}>
          {label}
        </Txt>
      </View>
    </Pressable>
  );
}

export default function Home() {
  const router = useRouter();
  const { user } = useAuth();
  const active = useQuery({ queryKey: ['bookings', 'active'], queryFn: () => api.bookings.list('active') });
  const firstName = user?.name.split(' ')[0] ?? '';

  return (
    <Screen tabBar onRefresh={() => void active.refetch()} refreshing={active.isRefetching}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.md }}>
        <Avatar name={user?.name ?? 'AAML'} />
        <View style={{ flex: 1 }}>
          <Txt variant="small">{greeting()}</Txt>
          <Txt variant="heading">{firstName}</Txt>
        </View>
        <NotificationBell />
      </View>

      <View>
        <Txt variant="display">Need an</Txt>
        <Txt variant="display" color={colors.muted}>
          ambulance?
        </Txt>
      </View>

      <View style={{ flexDirection: 'row', gap: space.md }}>
        <BookTile
          icon="medkit-outline"
          tone="peach"
          title="Transport"
          label="To or from hospital"
          onPress={() => router.push({ pathname: '/book', params: { type: 'personal' } })}
        />
        <BookTile
          icon="people-outline"
          tone="lavender"
          title="Event cover"
          label="Crews at your event"
          onPress={() => router.push({ pathname: '/book', params: { type: 'event' } })}
        />
      </View>

      <EmergencyNote />

      <SectionTitle title="Upcoming bookings" action={<TextAction label="See all" onPress={() => router.navigate('/bookings')} />} />
      {active.isPending ? (
        <Loading />
      ) : active.isError ? (
        <Banner message="We couldn't load your bookings. Pull down to try again." />
      ) : active.data.data.length === 0 ? (
        <Empty icon="calendar-outline" title="Nothing booked yet" message="Your requests and confirmed bookings show up here." />
      ) : (
        active.data.data.slice(0, 3).map((booking) => <BookingCard key={booking.id} booking={booking} />)
      )}
    </Screen>
  );
}
