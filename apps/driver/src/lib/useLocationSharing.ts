import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useAuth } from './auth';
import { isUnderway, useActiveJobs } from './jobs';
import { flush } from './locationQueue';
import { locationAccess, setTrackingMode, type LocationAccess, type TrackingMode } from './tracking';

/** What the phone allows, checked again whenever the app comes back to the front (the driver may have changed it in Settings). */
export function useLocationAccess() {
  const [access, setAccess] = useState<LocationAccess | null>(null);
  const refresh = useCallback(() => {
    void locationAccess().then(setAccess);
  }, []);

  useEffect(() => {
    refresh();
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && refresh());
    return () => subscription.remove();
  }, [refresh]);

  return { access, refresh };
}

/**
 * Turns location sharing on and off with the driver's duty and jobs. Mounted once, in the signed-in layout.
 */
export function useLocationSharing() {
  const { user } = useAuth();
  const jobs = useActiveJobs();
  const { access } = useLocationAccess();
  const onJob = !!jobs.data?.some(isUnderway);
  const allowed = access === 'always' || access === 'while-using';
  const mode: TrackingMode = !allowed ? 'off' : onJob ? 'job' : user?.on_duty ? 'idle' : 'off';

  useEffect(() => {
    setTrackingMode(mode).catch(() => undefined);
  }, [mode]);

  // Catch up on anything queued while the signal was gone.
  useEffect(() => {
    if (mode === 'off') return;
    void flush();
    const timer = setInterval(() => void flush(), 20_000);
    return () => clearInterval(timer);
  }, [mode]);

  return { mode, access };
}
