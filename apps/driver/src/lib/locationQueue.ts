import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiError, type LocationPoint } from '@aaml/shared';
import { api, session } from './api';

/*
 * GPS points wait here until they reach the API, so a tunnel or a dead zone loses nothing.
 * The queue is kept on the device, because on a phone the background task may run after the app was closed.
 */

const KEY = 'aaml-crew.location-queue';
/** About three hours of points on a job. Older points are dropped first when it is full. */
const MAX_POINTS = 2000;
const BATCH = 200;

let flushing: Promise<void> | null = null;

async function read(): Promise<LocationPoint[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as LocationPoint[]) : [];
  } catch {
    return [];
  }
}

async function write(points: LocationPoint[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(points.slice(-MAX_POINTS)));
}

export async function enqueue(points: LocationPoint[]) {
  if (!points.length) return;
  await write([...(await read()), ...points]);
}

export async function clearQueue() {
  await AsyncStorage.removeItem(KEY);
}

/** Sends what is queued, oldest first. Only one send runs at a time. */
export function flush(): Promise<void> {
  flushing ??= send().finally(() => {
    flushing = null;
  });
  return flushing;
}

async function send() {
  if (!(await session.ensureLoaded())) return;

  for (;;) {
    const queued = await read();
    if (!queued.length) return;
    const batch = queued.slice(0, BATCH);

    try {
      await api.driver.sendLocations(batch);
    } catch (error) {
      // 409: off duty, 401/403: signed out or not a driver, 422: bad points. Sending again won't help.
      if (!(error instanceof ApiError) || ![401, 403, 409, 422].includes(error.status)) return;
    }

    // Points may have been added while sending: keep those.
    const now = await read();
    await write(now.slice(batch.length));
  }
}
