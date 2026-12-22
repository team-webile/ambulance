import { createApiClient } from '@aaml/shared';
import { Platform } from 'react-native';
import { tokenStorage } from './storage';

const baseUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';

let token: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

/** Called once by the auth provider so a 401 anywhere signs the driver out. */
export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler;
}

export const session = {
  async load() {
    token = await tokenStorage.get();
    return token;
  },
  /** For background work that can start before the app has signed in (for example a location update after a relaunch). */
  async ensureLoaded() {
    return token ?? (await this.load());
  },
  async save(next: string) {
    token = next;
    await tokenStorage.set(next);
  },
  async clear() {
    token = null;
    await tokenStorage.clear();
  },
};

export const api = createApiClient({
  baseUrl,
  getToken: () => token,
  onUnauthorized: () => unauthorizedHandler?.(),
});

/** Name shown in the driver's list of signed-in devices. */
export const deviceName = `AAML Crew ${Platform.OS === 'web' ? 'web' : Platform.OS}`;
