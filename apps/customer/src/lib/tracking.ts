import type { CrewTracking } from '@aaml/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { api } from './api';
import { subscribe } from './realtime';

/**
 * Live crew positions for a booking: pushed over the live connection, or fetched every 15 seconds
 * while that connection is down.
 */
export function useCrewTracking(bookingId: number, enabled: boolean) {
  const queryClient = useQueryClient();
  const [live, setLive] = useState(false);
  const key = ['tracking', bookingId];

  const tracking = useQuery({
    queryKey: key,
    queryFn: async () => (await api.bookings.tracking(bookingId)).data,
    enabled,
    refetchInterval: live ? false : 15_000,
  });

  useEffect(() => {
    if (!enabled) return;
    const trackingKey = ['tracking', bookingId];
    const merge = (data: unknown) => {
      const crew = (data as { crew?: CrewTracking }).crew;
      if (!crew) return;
      queryClient.setQueryData<CrewTracking[]>(trackingKey, (crews = []) =>
        crews.some((c) => c.assignment_id === crew.assignment_id)
          ? crews.map((c) => (c.assignment_id === crew.assignment_id ? crew : c))
          : [...crews, crew],
      );
    };

    return subscribe(
      `booking.${bookingId}`,
      {
        'crew.location': merge,
        'crew.status': (data) => {
          merge(data);
          // The booking's own status may have moved too (in progress, completed).
          void queryClient.invalidateQueries({ queryKey: ['booking', bookingId] });
        },
      },
      setLive,
    );
  }, [bookingId, enabled, queryClient]);

  return { crews: tracking.data ?? [], live, isPending: tracking.isPending };
}

/** "About 7 min", counting down from when the ETA was worked out. */
export function etaLabel(eta: NonNullable<CrewTracking['eta']>, now = Date.now()): string {
  const left = eta.seconds - (now - new Date(eta.updated_at).getTime()) / 1000;
  const minutes = Math.max(1, Math.round(left / 60));
  return minutes < 60 ? `About ${minutes} min` : `About ${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}
