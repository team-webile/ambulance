import type { Booking } from '@aaml/shared';
import { View } from 'react-native';
import { Txt } from '@/components/ui';
import { colors, space } from '@/lib/theme';

/** Where from and to, joined by a dotted line. */
export function BookingRoute({ booking }: { booking: Booking }) {
  const isEvent = booking.type === 'event';
  const stops = [
    { label: isEvent ? 'Venue' : 'Pick up', title: booking.pickup.address, detail: undefined as string | undefined },
    ...(booking.dropoff
      ? [{ label: 'Drop off', title: booking.hospital?.name ?? booking.dropoff.address, detail: booking.hospital ? booking.dropoff.address : undefined }]
      : []),
  ];

  return (
    <View>
      {stops.map((stop, index) => {
        const last = index === stops.length - 1;
        return (
          <View key={stop.label} style={{ flexDirection: 'row', gap: space.md }}>
            <View style={{ alignItems: 'center', width: 18, paddingTop: 4 }}>
              <View
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  borderWidth: 3,
                  borderColor: index === 0 ? colors.brand : colors.ink,
                  backgroundColor: colors.surface,
                }}
              />
              {!last ? <View style={{ flex: 1, width: 0, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: colors.faint, marginVertical: 4 }} /> : null}
            </View>
            <View style={{ flex: 1, paddingBottom: last ? 0 : space.lg, gap: 2 }}>
              <Txt variant="caption">{stop.label}</Txt>
              <Txt variant="bodyStrong" numberOfLines={2}>
                {stop.title}
              </Txt>
              {stop.detail ? (
                <Txt variant="small" numberOfLines={1}>
                  {stop.detail}
                </Txt>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
