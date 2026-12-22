import type { DriverJob } from '@aaml/shared';
import { View } from 'react-native';
import { IconButton, Txt } from '@/components/ui';
import { openDirections } from '@/lib/links';
import { colors, space } from '@/lib/theme';

interface Stop {
  label: string;
  title: string;
  detail?: string | undefined;
  lat: number;
  lng: number;
}

export function stopsFor(job: DriverJob): Stop[] {
  const b = job.booking;
  const stops: Stop[] = [{ label: b.type === 'event' ? 'Venue' : 'Pick up', title: b.pickup.address, ...b.pickup }];
  if (b.dropoff) {
    stops.push({
      label: 'Drop off',
      title: b.hospital?.name ?? b.dropoff.address,
      detail: b.hospital ? b.dropoff.address : undefined,
      ...b.dropoff,
    });
  }
  return stops;
}

/**
 * Pick-up and drop-off joined by a dotted line, each with a round directions button.
 */
export function Route({ job, onDark }: { job: DriverJob; onDark?: boolean }) {
  const stops = stopsFor(job);
  const ink = onDark ? colors.onInk : colors.ink;
  const muted = onDark ? colors.onInkMuted : colors.muted;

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
                  borderColor: index === 0 ? colors.brand : ink,
                  backgroundColor: onDark ? colors.ink : colors.surface,
                }}
              />
              {!last ? (
                <View style={{ flex: 1, width: 0, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: muted, marginVertical: 4 }} />
              ) : null}
            </View>
            <View style={{ flex: 1, paddingBottom: last ? 0 : space.lg, gap: 2 }}>
              <Txt variant="caption" color={muted}>
                {stop.label}
              </Txt>
              <Txt variant="bodyStrong" color={ink} numberOfLines={2}>
                {stop.title}
              </Txt>
              {stop.detail ? (
                <Txt variant="small" color={muted} numberOfLines={1}>
                  {stop.detail}
                </Txt>
              ) : null}
            </View>
            <IconButton
              icon="navigate"
              label={`Directions to ${stop.label.toLowerCase()}`}
              tone={onDark ? 'glass' : 'light'}
              size={42}
              onPress={() => openDirections(stop)}
            />
          </View>
        );
      })}
    </View>
  );
}
