import type { LocationPoint } from '@aaml/shared';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Linking } from 'react-native';
import { enqueue, flush } from './locationQueue';

/*
 * Background location for iOS and Android (the web version is tracking.web.ts).
 * On a job: a point every 5 seconds or 25 metres. On duty between jobs: one a minute. Off duty: nothing.
 */

export type TrackingMode = 'off' | 'idle' | 'job';
export type LocationAccess = 'always' | 'while-using' | 'denied' | 'unknown';

const TASK = 'aaml-crew-location';

export function toPoint(location: Location.LocationObject): LocationPoint {
  const { latitude, longitude, heading, speed, accuracy } = location.coords;
  return {
    lat: latitude,
    lng: longitude,
    heading: heading !== null && heading >= 0 ? heading : null,
    speed: speed !== null && speed >= 0 ? speed : null,
    accuracy,
    recorded_at: new Date(location.timestamp).toISOString(),
  };
}

// Registered when this module loads (the root layout imports it), so the task exists when the OS wakes the app.
TaskManager.defineTask<{ locations: Location.LocationObject[] }>(TASK, async ({ data, error }) => {
  if (error || !data) return;
  await enqueue(data.locations.map(toPoint));
  await flush();
});

export async function locationAccess(): Promise<LocationAccess> {
  const foreground = await Location.getForegroundPermissionsAsync();
  if (foreground.status === 'denied') return 'denied';
  if (foreground.status !== 'granted') return 'unknown';
  const background = await Location.getBackgroundPermissionsAsync();
  return background.status === 'granted' ? 'always' : 'while-using';
}

/** Asks for "while using", then "always". Returns what the driver allowed. */
export async function requestLocationAccess(): Promise<LocationAccess> {
  const foreground = await Location.requestForegroundPermissionsAsync();
  if (foreground.status !== 'granted') return foreground.canAskAgain ? 'unknown' : 'denied';
  const background = await Location.requestBackgroundPermissionsAsync();
  return background.status === 'granted' ? 'always' : 'while-using';
}

export function openLocationSettings() {
  void Linking.openSettings();
}

let current: TrackingMode = 'off';

export async function setTrackingMode(mode: TrackingMode) {
  if (mode === current) return;
  const running = await Location.hasStartedLocationUpdatesAsync(TASK).catch(() => false);

  if (mode === 'off') {
    if (running) await Location.stopLocationUpdatesAsync(TASK);
    current = 'off';
    return;
  }

  const onJob = mode === 'job';
  // Starting again with new options replaces the running ones.
  await Location.startLocationUpdatesAsync(TASK, {
    accuracy: onJob ? Location.Accuracy.BestForNavigation : Location.Accuracy.Balanced,
    timeInterval: onJob ? 5_000 : 60_000,
    distanceInterval: onJob ? 25 : 100,
    activityType: Location.ActivityType.AutomotiveNavigation,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: 'AAML Crew is sharing your location',
      notificationBody: onJob
        ? 'Dispatch and your customer can see the ambulance on the map.'
        : 'Dispatch can see you while you are on duty.',
      notificationColor: '#D21F3C',
    },
  });
  current = mode;
}
