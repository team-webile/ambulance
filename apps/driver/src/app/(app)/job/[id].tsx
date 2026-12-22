import type { AssignmentStatus } from '@aaml/shared';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { jobTitle } from '@/components/JobCard';
import { JobStatusBadge } from '@/components/JobStatusBadge';
import { Route } from '@/components/Route';
import { Avatar, Banner, Button, Card, Header, IconButton, IconCircle, type IconName, Loading, Screen, SectionTitle, Txt } from '@/components/ui';
import { confirm } from '@/lib/confirm';
import { dayLabel, formatDateTime, timeLabel } from '@/lib/dates';
import { useAdvanceJob, useJob } from '@/lib/jobs';
import { call } from '@/lib/links';
import { colors, space, type Tone } from '@/lib/theme';

const historyNames: Record<string, string> = {
  assigned: 'Assigned to you',
  en_route: 'On the way',
  on_scene: 'On scene',
  transporting: 'Transporting',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const actionIcons: Partial<Record<AssignmentStatus, IconName>> = {
  en_route: 'navigate',
  on_scene: 'location',
  transporting: 'medkit',
  completed: 'checkmark-done',
};

const tones: Tone[] = ['mint', 'lime', 'peach', 'lavender'];

function Feature({ icon, tone, label }: { icon: IconName; tone: Tone; label: string }) {
  return (
    <View style={{ alignItems: 'center', gap: space.sm, width: 76 }}>
      <IconCircle icon={icon} tone={tone} size={56} />
      <Txt variant="small" color={colors.inkSoft} numberOfLines={2} style={{ textAlign: 'center' }}>
        {label}
      </Txt>
    </View>
  );
}

function Contact({ role, name, phone, tone }: { role: string; name: string | null; phone: string | null; tone: Tone }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <Avatar name={name ?? role} size={46} tone={tone} />
      <View style={{ flex: 1 }}>
        <Txt variant="bodyStrong" numberOfLines={1}>
          {name ?? 'Not given'}
        </Txt>
        <Txt variant="small">{role}</Txt>
      </View>
      {phone ? <IconButton icon="call" label={`Call ${role.toLowerCase()}`} tone="success" size={44} onPress={() => call(phone)} /> : null}
    </View>
  );
}

export default function JobDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = useJob(Number(id));
  const [error, setError] = useState<string | null>(null);
  const advance = useAdvanceJob(setError);

  if (job.isPending) return <Loading />;
  if (job.isError) {
    return (
      <Screen header={<Header title="Job" />}>
        <Banner message="Could not load this job. Go back and try again." />
      </Screen>
    );
  }

  const j = job.data;
  const b = j.booking;
  const isEvent = b.type === 'event';
  const next = j.next_action;

  async function moveOn() {
    if (!next) return;
    if (next.status === 'completed' && !(await confirm('Complete this job?', 'Only do this once the crew is free for the next job.', 'Complete'))) {
      return;
    }
    setError(null);
    advance.mutate({ id: j.id, status: next.status });
  }

  const features: { icon: IconName; label: string }[] = [
    ...(isEvent
      ? [
          { icon: 'car-outline' as IconName, label: `${b.ambulance_count} ambulance${b.ambulance_count === 1 ? '' : 's'}` },
          ...(b.event?.expected_attendees ? [{ icon: 'people-outline' as IconName, label: `${b.event.expected_attendees} guests` }] : []),
          ...(b.event?.category ? [{ icon: 'pricetag-outline' as IconName, label: b.event.category }] : []),
        ]
      : []),
    ...b.addons.map((addon) => ({ icon: 'medical-outline' as IconName, label: addon.quantity > 1 ? `${addon.name} x${addon.quantity}` : addon.name })),
  ];

  const footer =
    next && !j.blocked_reason ? (
      <Button
        label={next.label}
        icon={actionIcons[next.status] ?? 'checkmark'}
        variant={next.status === 'en_route' ? 'brand' : 'primary'}
        loading={advance.isPending}
        onPress={() => void moveOn()}
      />
    ) : undefined;

  return (
    <Screen header={<Header title={b.reference} />} footer={footer} onRefresh={() => void job.refetch()} refreshing={job.isRefetching}>
      <Card dark style={{ gap: space.sm }}>
        <JobStatusBadge status={j.status} label={j.status_label} onDark />
        <Txt variant="title" color={colors.onInk}>
          {jobTitle(j)}
        </Txt>
        <Txt variant="bodyStrong" color={colors.onInkMuted}>
          {dayLabel(b.starts_at)} · {timeLabel(b.starts_at)}
          {b.ends_at ? ` to ${timeLabel(b.ends_at)}` : ''}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.sm }}>
          <IconCircle icon="car-sport" size={36} background="rgba(255,255,255,0.12)" color={colors.onInk} />
          <Txt variant="label" color={colors.onInk}>
            {j.ambulance.call_sign}
          </Txt>
          <Txt variant="small" color={colors.onInkMuted}>
            {[j.ambulance.plate_number, j.ambulance.type].filter(Boolean).join(' · ')}
          </Txt>
        </View>
      </Card>

      <Banner message={error} />
      <Banner tone="warning" message={j.blocked_reason} />
      {j.status === 'cancelled' ? <Banner message={`This booking was cancelled${b.cancel_reason ? `: ${b.cancel_reason}` : '.'}`} /> : null}

      <Card>
        <SectionTitle title="Route" />
        <Route job={j} />
      </Card>

      {features.length ? (
        <Card>
          <SectionTitle title={isEvent ? 'Event' : 'Needs'} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
            {features.map((feature, index) => (
              <Feature key={feature.label} icon={feature.icon} label={feature.label} tone={tones[index % tones.length] ?? 'mint'} />
            ))}
          </View>
        </Card>
      ) : null}

      {b.patient || b.customer ? (
        <Card style={{ gap: space.lg }}>
          <SectionTitle title="Contacts" />
          {b.patient ? <Contact role="Patient" name={b.patient.name} phone={b.patient.phone} tone="peach" /> : null}
          {b.customer ? <Contact role="Booked by" name={b.customer.name} phone={b.customer.phone} tone="lavender" /> : null}
          {b.hospital?.phone ? <Contact role="Hospital" name={b.hospital.name} phone={b.hospital.phone} tone="mint" /> : null}
        </Card>
      ) : (
        <Txt variant="small" style={{ textAlign: 'center' }}>
          Contact details are hidden once a job is finished.
        </Txt>
      )}

      {b.notes ? (
        <Card>
          <SectionTitle title="Notes" />
          <Txt>{b.notes}</Txt>
        </Card>
      ) : null}

      {j.crew?.length ? (
        <Card style={{ gap: space.lg }}>
          <SectionTitle title="Other crews" />
          {j.crew.map((crew) => (
            <View key={crew.call_sign} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <IconCircle icon="car-sport-outline" tone="lime" />
              <View style={{ flex: 1 }}>
                <Txt variant="bodyStrong">{crew.call_sign}</Txt>
                <Txt variant="small">{crew.driver_name}</Txt>
              </View>
              <JobStatusBadge status={crew.status} label={crew.status_label} />
            </View>
          ))}
        </Card>
      ) : null}

      {j.history?.length ? (
        <Card>
          <SectionTitle title="Timeline" />
          {j.history.map((entry, index) => {
            const latest = index === j.history!.length - 1;
            return (
              <View key={`${entry.status}-${index}`} style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: latest ? colors.brand : colors.line }} />
                <Txt variant={latest ? 'bodyStrong' : 'body'} style={{ flex: 1 }}>
                  {historyNames[entry.status] ?? entry.status}
                </Txt>
                <Txt variant="small">{formatDateTime(entry.at)}</Txt>
              </View>
            );
          })}
        </Card>
      ) : null}
    </Screen>
  );
}
