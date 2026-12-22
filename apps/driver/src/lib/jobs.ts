import { ApiError, type AssignmentStatus, type DriverJob } from '@aaml/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';

/** Open jobs. Refreshed every 30 seconds until push notifications arrive (Phase 6). */
export function useActiveJobs() {
  return useQuery({
    queryKey: ['jobs', 'active'],
    queryFn: async () => (await api.driver.activeJobs()).data,
    refetchInterval: 30_000,
  });
}

export function useJob(id: number) {
  return useQuery({ queryKey: ['job', id], queryFn: () => api.driver.job(id), refetchInterval: 30_000 });
}

export function isUnderway(job: DriverJob): boolean {
  return job.status === 'en_route' || job.status === 'on_scene' || job.status === 'transporting';
}

/** Moves a job to its next status and refreshes every list that shows it. */
export function useAdvanceJob(onError: (message: string) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: AssignmentStatus }) => api.driver.updateStatus(id, status),
    onSuccess: (job) => {
      queryClient.setQueryData(['job', job.id], job);
      void queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
    onError: (error) => {
      onError(error instanceof ApiError ? error.message : 'Could not update the job. Check your signal and try again.');
      void queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}
