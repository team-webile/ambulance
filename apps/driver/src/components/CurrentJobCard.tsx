import type { DriverJob } from '@aaml/shared';
import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';
import { jobTitle } from '@/components/JobCard';
import { JobStatusBadge } from '@/components/JobStatusBadge';
import { Route } from '@/components/Route';
import { Button, Card, Txt } from '@/components/ui';
import { timeLabel } from '@/lib/dates';
import { colors, space } from '@/lib/theme';

/** The job underway, in a dark card with its route and the next-step button. */
export function CurrentJobCard({ job, onNext, busy }: { job: DriverJob; onNext: () => void; busy: boolean }) {
  return (
    <Card dark style={{ gap: space.lg }}>
      <Link href={{ pathname: '/job/[id]', params: { id: job.id } }} asChild>
        <Pressable accessibilityRole="link" style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <JobStatusBadge status={job.status} label={job.status_label} onDark />
            <Txt variant="small" color={colors.onInkMuted}>
              {job.booking.reference}
            </Txt>
          </View>
          <Txt variant="title" color={colors.onInk}>
            {jobTitle(job)}
          </Txt>
          <Txt variant="small" color={colors.onInkMuted}>
            {job.ambulance.call_sign} · started {job.started_at ? timeLabel(job.started_at) : 'now'} · tap for details
          </Txt>
        </Pressable>
      </Link>
      <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.1)' }} />
      <Route job={job} onDark />
      {job.next_action ? (
        <Button label={job.next_action.label} icon="checkmark" variant="light" loading={busy} onPress={onNext} />
      ) : null}
    </Card>
  );
}
