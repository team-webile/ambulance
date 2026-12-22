import { formatUsd, type Booking } from '@aaml/shared';
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDateTime } from '@/lib/dates';
import { colors, radius, space, type } from '@/lib/theme';

export function BookingCard({ booking }: { booking: Booking }) {
  const title = booking.type === 'event' ? (booking.event?.name ?? 'Event cover') : 'Patient transport';
  const destination = booking.hospital?.name ?? booking.dropoff?.address;

  return (
    <Link href={{ pathname: '/bookings/[id]', params: { id: booking.id } }} asChild>
      <Pressable
        accessibilityRole="link"
        style={({ pressed }) => ({
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.line,
          padding: space.lg,
          gap: space.sm,
          opacity: pressed ? 0.85 : 1,
        })}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.md }}>
          <Text style={[type.heading, { flex: 1 }]} numberOfLines={1}>
            {title}
          </Text>
          <StatusBadge status={booking.status} label={booking.status_label} />
        </View>
        <Text style={type.body}>{formatDateTime(booking.starts_at)}</Text>
        <Text style={type.small} numberOfLines={2}>
          {booking.pickup.address}
          {destination ? ` to ${destination}` : ''}
        </Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={type.small}>{booking.reference}</Text>
          {booking.quote ? <Text style={[type.label, { color: colors.ink }]}>{formatUsd(booking.quote.amount_cents)}</Text> : null}
        </View>
      </Pressable>
    </Link>
  );
}
