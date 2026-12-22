import type { LocationPoint } from '@aaml/shared';
import { enqueue, flush } from './locationQueue';

/*
 * Browser version, for testing on the web: the page has to stay open, there is no background tracking.
 * Same modes and intervals as tracking.ts.
 */

export type TrackingMode = 'off' | 'idle' | 'job';
export type LocationAccess = 'always' | 'while-using' | 'denied' | 'unknown';

let current: TrackingMode = 'off';
let watchId: number | null = null;
let lastSent = 0;

function toPoint(position: GeolocationPosition): LocationPoint {
  const { latitude, longitude, heading, speed, accuracy } = position.coords;
  return {
    lat: latitude,
    lng: longitude,
    heading: heading !== null && !Number.isNaN(heading) ? heading : null,
    speed,
    accuracy,
    recorded_at: new Date(position.timestamp).toISOString(),
  };
}

export async function locationAccess(): Promise<LocationAccess> {
  if (!navigator.geolocation) return 'denied';
  try {
    const status = await navigator.permissions.query({ name: 'geolocation' });
    // A browser tab has no "always": while the page is open is all there is.
    return status.state === 'granted' ? 'always' : status.state === 'denied' ? 'denied' : 'unknown';
  } catch {
    return 'unknown';
  }
}

export function requestLocationAccess(): Promise<LocationAccess> {
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      () => resolve('always'),
      (error) => resolve(error.code === error.PERMISSION_DENIED ? 'denied' : 'unknown'),
    );
  });
}

export function openLocationSettings() {
  window.alert('Allow location for this site in your browser settings, then come back.');
}

export async function setTrackingMode(mode: TrackingMode) {
  if (mode === current) return;
  if (watchId !== null) navigator.geolocation.clearWatch(watchId);
  watchId = null;
  current = mode;
  if (mode === 'off') return;

  const every = mode === 'job' ? 5_000 : 60_000;
  watchId = navigator.geolocation.watchPosition(
    (position) => {
      if (position.timestamp - lastSent < every) return;
      lastSent = position.timestamp;
      void enqueue([toPoint(position)]).then(flush);
    },
    () => undefined,
    { enableHighAccuracy: mode === 'job', maximumAge: 5_000 },
  );
}
