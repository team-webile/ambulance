import type { DriverJob } from '@aaml/shared';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { JobCard } from '@/components/JobCard';
import { Banner, Button, Empty, Loading, PageTitle, Screen, Segmented, Txt } from '@/components/ui';
import { api } from '@/lib/api';
import { isSameDay } from '@/lib/dates';
import { useActiveJobs } from '@/lib/jobs';
import { colors, fonts, radius, shadow, space } from '@/lib/theme';

type Scope = 'active' | 'past';

/** Today and the next six days. */
function nextDays(): Date[] {
  return Array.from({ length: 7 }, (_, offset) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() + offset);
    return day;
  });
}

function DayStrip({ days, jobs, selected, onSelect }: { days: Date[]; jobs: DriverJob[]; selected: Date | null; onSelect: (day: Date | null) => void }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -space.xl }}
      contentContainerStyle={{ gap: space.sm, paddingHorizontal: space.xl, paddingVertical: space.md }}>
      <DayPill top="ALL" bottom={String(jobs.length)} selected={selected === null} onPress={() => onSelect(null)} />
      {days.map((day) => {
        const count = jobs.filter((job) => isSameDay(job.booking.starts_at, day)).length;
        return (
          <DayPill
            key={day.toISOString()}
            top={day.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}
            bottom={String(day.getDate())}
            dot={count > 0}
            selected={selected?.getTime() === day.getTime()}
            onPress={() => onSelect(day)}
          />
        );
      })}
    </ScrollView>
  );
}

function DayPill({ top, bottom, selected, dot, onPress }: { top: string; bottom: string; selected: boolean; dot?: boolean; onPress: () => void }) {
  const color = selected ? colors.onInk : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        { width: 62, height: 86, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', gap: 2 },
        selected ? { backgroundColor: colors.ink } : { backgroundColor: colors.surface, ...shadow.card },
      ]}>
      <Txt variant="caption" color={selected ? colors.onInkMuted : colors.muted}>
        {top}
      </Txt>
      <Txt variant="heading" color={color} style={{ fontFamily: fonts.semibold }}>
        {bottom}
      </Txt>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: dot ? colors.brand : 'transparent' }} />
    </Pressable>
  );
}

export default function Jobs() {
  const [scope, setScope] = useState<Scope>('active');
  const [day, setDay] = useState<Date | null>(null);
  const [days] = useState(nextDays);
  const active = useActiveJobs();
  const past = useInfiniteQuery({
    queryKey: ['jobs', 'past'],
    queryFn: ({ pageParam }) => api.driver.pastJobs(pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined),
    enabled: scope === 'past',
  });

  const upcoming = active.data ?? [];
  const list =
    scope === 'active'
      ? upcoming.filter((job) => day === null || isSameDay(job.booking.starts_at, day))
      : past.data?.pages.flatMap((page) => page.data);
  const loading = scope === 'active' ? active.isPending : past.isPending;
  const failed = scope === 'active' ? active.isError : past.isError;
  const total = scope === 'past' ? past.data?.pages[0]?.meta.total : list?.length;

  return (
    <Screen tabBar onRefresh={() => void (scope === 'active' ? active.refetch() : past.refetch())} refreshing={active.isRefetching || past.isRefetching}>
      <PageTitle title="Jobs" subtitle={new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} />
      <Segmented<Scope>
        options={[
          { value: 'active', label: 'Upcoming' },
          { value: 'past', label: 'Past' },
        ]}
        value={scope}
        onChange={setScope}
      />
      {scope === 'active' && active.data ? <DayStrip days={days} jobs={upcoming} selected={day} onSelect={setDay} /> : null}

      {failed ? <Banner message="Could not load jobs. Pull down to try again." /> : null}
      {loading ? <Loading /> : null}
      {list && total !== undefined ? (
        <Txt variant="heading">
          {total} {total === 1 ? 'job' : 'jobs'}
        </Txt>
      ) : null}
      {list?.map((job) => <JobCard key={job.id} job={job} />)}
      {list && list.length === 0 ? (
        <Empty
          icon={scope === 'active' ? 'calendar-clear-outline' : 'archive-outline'}
          title={scope === 'active' ? 'Nothing scheduled' : 'No finished jobs yet'}
          message={scope === 'active' ? 'Jobs dispatch assigns to you show up here.' : 'Completed and cancelled jobs are kept here.'}
        />
      ) : null}
      {scope === 'past' && past.hasNextPage ? (
        <Button label="Show more" variant="secondary" loading={past.isFetchingNextPage} onPress={() => void past.fetchNextPage()} />
      ) : null}
    </Screen>
  );
}
