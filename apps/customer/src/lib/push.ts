import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { api } from './api';

/*
 * Push notifications through Expo (iOS and Android). The web version, push.web.ts, does nothing:
 * the web build relies on email and the in-app list.
 */

/** What the API puts in a push's data (App\Notifications\AppNotification::target). */
export interface PushData {
  kind?: string;
  booking_id?: number;
  assignment_id?: number;
}

// Show notifications that arrive while the app is open, too.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

let registeredToken: string | null = null;

/**
 * Sends this phone's push token to the API. With `ask`, shows the system prompt if the user hasn't answered yet.
 * Needs a real device and the EAS project id (app.json extra.eas.projectId, set by `eas init`).
 */
export async function registerForPush(ask: boolean): Promise<'registered' | 'denied' | 'unavailable'> {
  const projectId: unknown = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!Device.isDevice || typeof projectId !== 'string') return 'unavailable';

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Booking updates',
      importance: AndroidImportance.HIGH,
    });
  }

  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted' && ask) status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== 'granted') return 'denied';

  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
  await api.me.registerDevice(token, Platform.OS === 'ios' ? 'ios' : 'android');
  registeredToken = token;
  return 'registered';
}

/** Stops pushes to this phone. Called before signing out, while the token still works. */
export async function unregisterPush() {
  if (!registeredToken) return;
  await api.me.unregisterDevice(registeredToken).catch(() => undefined);
  registeredToken = null;
}

/**
 * `onReceive` runs when a notification arrives with the app open (to refresh data);
 * `onOpen` when the user taps one, also one that launched the app.
 */
export function usePushHandlers(onReceive: (data: PushData) => void, onOpen: (data: PushData) => void) {
  const response = Notifications.useLastNotificationResponse();
  const handled = useRef<string | null>(null);
  const receive = useRef(onReceive);
  const open = useRef(onOpen);

  useEffect(() => {
    receive.current = onReceive;
    open.current = onOpen;
  });

  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener((notification) =>
      receive.current(notification.request.content.data as PushData),
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const id = response.notification.request.identifier;
    if (handled.current === id) return;
    handled.current = id;
    open.current(response.notification.request.content.data as PushData);
  }, [response]);
}
