import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookingCard } from '@/components/BookingCard';
import { Banner, Button, Heading, Loading, Small } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { colors, space } from '@/lib/theme';

export default function Home() {
  const router = useRouter();
  const { user } = useAuth();
  const active = useQuery({ queryKey: ['bookings', 'active'], queryFn: () => api.bookings.list('active') });
  const firstName = user?.name.split(' ')[0] ?? '';

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }}>
        <View style={{ width: '100%', maxWidth: 640, alignSelf: 'center', gap: space.lg }}>
          <View style={{ gap: space.xs, paddingTop: space.md }}>
            <Small>AAML</Small>
            <Text style={{ fontSize: 28, fontWeight: '800', color: colors.ink, letterSpacing: -0.4 }}>Hello {firstName}</Text>
          </View>

          <View style={{ backgroundColor: colors.brand, borderRadius: 20, padding: space.xl, gap: space.md }}>
            <Text style={{ color: colors.surface, fontSize: 20, fontWeight: '700' }}>Need an ambulance?</Text>
            <Text style={{ color: colors.brandSoft, fontSize: 15, lineHeight: 21 }}>
              Tell us where and when. We’ll send you a price to confirm.
            </Text>
            <Button label="Book now" variant="secondary" onPress={() => router.push('/book')} />
          </View>

          <Small>In a life-threatening emergency, call 911.</Small>

          <Heading>Your upcoming bookings</Heading>
          {active.isPending ? (
            <Loading />
          ) : active.isError ? (
            <Banner message="We couldn't load your bookings. Pull down or try again later." />
          ) : active.data.data.length === 0 ? (
            <Small>No upcoming bookings yet.</Small>
          ) : (
            active.data.data.slice(0, 3).map((booking) => <BookingCard key={booking.id} booking={booking} />)
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
