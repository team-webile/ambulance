import type { DriverJob } from '@aaml/shared';
import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';
import { stopsFor } from '@/components/Route';
import { Card, IconCircle, Txt } from '@/components/ui';
import { dayLabel, timeLabel } from '@/lib/dates';
import { colors, radius, space } from '@/lib/theme';
import { JobStatusBadge } from './JobStatusBadge';

export function jobTitle(job: DriverJob): string {
  return job.booking.type === 'event' ? (job.booking.event?.name ?? 'Event cover') : 'Patient transport';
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

/** A job in a list: what, when, and where from and to. Opens the job. */
export function JobCard({ job }: { job: DriverJob }) {
  const b = job.booking;
  const [from, to] = stopsFor(job);

  return (
    <Link href={{ pathname: '/job/[id]', params: { id: job.id } }} asChild>
      <Pressable accessibilityRole="link" style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] })}>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <IconCircle icon={b.type === 'event' ? 'people' : 'medkit'} tone={b.type === 'event' ? 'lavender' : 'peach'} size={46} />
            <View style={{ flex: 1 }}>
              <Txt variant="bodyStrong" numberOfLines={1}>
                {jobTitle(job)}
              </Txt>
              <Txt variant="small" numberOfLines={1}>
                {b.reference} · {job.ambulance.call_sign}
              </Txt>
            </View>
            <JobStatusBadge status={job.status} label={job.status_label} />
          </View>

          <View>
            <Txt variant="small">{dayLabel(b.starts_at)}</Txt>
            <Txt variant="title">
              {timeLabel(b.starts_at)}
              {b.ends_at ? <Txt variant="heading" color={colors.muted}>{`  to ${timeLabel(b.ends_at)}`}</Txt> : null}
            </Txt>
          </View>

          <View style={{ flexDirection: 'row', gap: space.sm }}>
            {from ? <StopChip label={from.label} title={from.title} tone="lavender" /> : null}
            {to ? <StopChip label={to.label} title={to.title} tone="mint" /> : null}
          </View>

          {job.blocked_reason ? (
            <Txt variant="small" color={colors.warning}>
              {job.blocked_reason}
            </Txt>
          ) : null}
        </Card>
      </Pressable>
    </Link>
  );
}
