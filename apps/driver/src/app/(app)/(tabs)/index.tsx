import { ApiError } from '@aaml/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { CurrentJobCard } from '@/components/CurrentJobCard';
import { JobCard } from '@/components/JobCard';
import { NotificationBell } from '@/components/NotificationBell';
import { Avatar, Banner, Card, Empty, Loading, Screen, SectionTitle, TextAction, Tile, Toggle, Txt } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { confirm } from '@/lib/confirm';
import { greeting, isSameDay } from '@/lib/dates';
import { isUnderway, useActiveJobs, useAdvanceJob } from '@/lib/jobs';
import { useLocationAccess } from '@/lib/useLocationSharing';
import { colors, space } from '@/lib/theme';

export default function Today() {
  const { user, setUser } = useAuth();
  const jobs = useActiveJobs();
  const finished = useQuery({ queryKey: ['jobs', 'past', 'count'], queryFn: async () => (await api.driver.pastJobs(1)).meta.total });
  const [error, setError] = useState<string | null>(null);
  const advance = useAdvanceJob(setError);
  const { access } = useLocationAccess();
  const locationOn = access === 'always' || access === 'while-using';

  const duty = useMutation({
    mutationFn: (onDuty: boolean) => api.driver.setDuty(onDuty),
    onMutate: () => setError(null),
    onSuccess: setUser,
    onError: (e) => setError(e instanceof ApiError ? e.message : 'Could not change your duty status. Try again.'),
  });

  if (!user) return null;

  const current = jobs.data?.find(isUnderway);
  const upcoming = jobs.data?.filter((job) => !isUnderway(job)) ?? [];
  const today = (jobs.data ?? []).filter((job) => isSameDay(job.booking.starts_at, new Date()));
  const onDuty = duty.isPending ? !!duty.variables : !!user.on_duty;

  async function moveOn() {
    if (!current?.next_action) return;
    const { status } = current.next_action;
    if (status === 'completed' && !(await confirm('Complete this job?', 'Only do this once the crew is free for the next job.', 'Complete'))) {
      return;
    }
    setError(null);
    advance.mutate({ id: current.id, status });
  }

  return (
    <Screen tabBar onRefresh={() => void jobs.refetch()} refreshing={jobs.isRefetching}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <Avatar name={user.name} status={onDuty ? 'online' : 'offline'} />
        <View style={{ flex: 1 }}>
          <Txt variant="small">{greeting()}</Txt>
          <Txt variant="heading" numberOfLines={1}>
            {user.name}
          </Txt>
        </View>
        <NotificationBell />
      </View>

      <View>
        <Txt variant="display" color={onDuty ? colors.success : colors.brand}>
          {onDuty ? 'You are on duty' : 'You are off duty'}
        </Txt>
        <Txt variant="display" color={colors.muted}>
          {current ? 'Job in progress' : today.length === 1 ? '1 job today' : today.length ? `${today.length} jobs today` : 'No jobs today'}
        </Txt>
      </View>

      <Card style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: space.lg }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="bodyStrong">{onDuty ? 'Available to dispatch' : 'Not available'}</Txt>
          <Txt variant="small">{onDuty ? 'Switch off when your shift ends.' : 'Switch on when your shift starts.'}</Txt>
        </View>
        <Toggle
          label="On duty"
          value={onDuty}
          onChange={(value) => {
            // Ask for location first, so dispatch can see the driver from the start of the shift.
            if (value && access !== null && !locationOn) router.push('/location');
            duty.mutate(value);
          }}
          disabled={duty.isPending}
        />
      </Card>

      {(onDuty || current) && access !== null && access !== 'always' ? (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.lg, backgroundColor: colors.warningSoft }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="bodyStrong" color={colors.warning}>
              {locationOn ? 'Location only while the app is open' : 'Location is off'}
            </Txt>
            <Txt variant="small" color={colors.warning}>
              {locationOn ? 'Allow it all the time so the map keeps updating.' : 'Dispatch and customers can’t see the ambulance.'}
            </Txt>
          </View>
          <TextAction label="Fix" onPress={() => router.push('/location')} />
        </Card>
      ) : null}

      <Banner message={error} />

      <View style={{ flexDirection: 'row', gap: space.md }}>
        <Tile icon="today-outline" tone="mint" value={String(today.length)} label="Today" />
        <Tile icon="time-outline" tone="lime" value={String(upcoming.length)} label="Upcoming" />
        <Tile icon="checkmark-done" tone="peach" value={finished.data === undefined ? '-' : String(finished.data)} label="Completed" />
      </View>

      {jobs.isPending ? <Loading /> : null}
      {jobs.isError ? <Banner message="Could not load your jobs. Pull down to try again." /> : null}

      {current ? (
        <>
          <SectionTitle title="Current job" />
          <CurrentJobCard job={current} busy={advance.isPending} onNext={() => void moveOn()} />
        </>
      ) : null}

      {jobs.data ? (
        <>
          <SectionTitle
            title={current ? 'Next up' : 'Scheduled jobs'}
            action={
              upcoming.length ? (
                <TextAction label="See all" onPress={() => router.navigate('/jobs')} />
              ) : undefined
            }
          />
          {upcoming.length ? (
            upcoming.slice(0, 3).map((job) => <JobCard key={job.id} job={job} />)
          ) : (
            <Empty icon="calendar-clear-outline" title="Nothing scheduled" message="New jobs from dispatch show up here." />
          )}
        </>
      ) : null}
    </Screen>
  );
}
