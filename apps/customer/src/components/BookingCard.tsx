import { formatUsd, type Booking } from '@aaml/shared';
import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';
import { StatusBadge } from '@/components/StatusBadge';
import { Card, IconCircle, Txt } from '@/components/ui';
import { dayLabel, timeLabel } from '@/lib/dates';
import { colors, radius, space } from '@/lib/theme';

export function bookingTitle(booking: Booking): string {
  return booking.type === 'event' ? (booking.event?.name ?? 'Event cover') : 'Patient transport';
}

function StopChip({ label, title, tone }: { label: string; title: string; tone: 'lavender' | 'mint' }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.sm, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted }}>
      <IconCircle icon={tone === 'lavender' ? 'locate' : 'flag'} tone={tone} size={36} />
      <View style={{ flex: 1 }}>
        <Txt variant="label">{label}</Txt>
        <Txt variant="small" numberOfLines={1}>
          {title}
        </Txt>
      </View>
    </View>
  );
}

/** A booking in a list: what, when, where and the price. Opens the booking. */
export function BookingCard({ booking }: { booking: Booking }) {
  const isEvent = booking.type === 'event';
  const destination = booking.hospital?.name ?? booking.dropoff?.address;

  return (
    <Link href={{ pathname: '/bookings/[id]', params: { id: booking.id } }} asChild>
      <Pressable accessibilityRole="link" style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] })}>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <IconCircle icon={isEvent ? 'people' : 'medkit'} tone={isEvent ? 'lavender' : 'peach'} size={46} />
            <View style={{ flex: 1 }}>
              <Txt variant="bodyStrong" numberOfLines={1}>
                {bookingTitle(booking)}
              </Txt>
              <Txt variant="small" numberOfLines={1}>
                {booking.reference}
              </Txt>
            </View>
            <StatusBadge status={booking.status} label={booking.status_label} />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: space.md }}>
            <View>
              <Txt variant="small">{dayLabel(booking.starts_at)}</Txt>
              <Txt variant="title">{timeLabel(booking.starts_at)}</Txt>
            </View>
            {booking.quote ? <Txt variant="heading">{formatUsd(booking.quote.amount_cents)}</Txt> : null}
          </View>

          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <StopChip label={isEvent ? 'Venue' : 'Pick up'} title={booking.pickup.address} tone="lavender" />
            {destination ? <StopChip label="Drop off" title={destination} tone="mint" /> : null}
          </View>
        </Card>
      </Pressable>
    </Link>
  );
}
