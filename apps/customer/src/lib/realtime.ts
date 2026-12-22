import Pusher, { type Channel } from 'pusher-js';
import { api } from './api';

/*
 * The live connection to the AAML API (Laravel Reverb, which speaks the Pusher protocol).
 * Private channels are signed by the API with the customer's token. Without EXPO_PUBLIC_REVERB_KEY
 * there is no live connection and screens fall back to polling.
 */

const key = process.env.EXPO_PUBLIC_REVERB_KEY;
const host = process.env.EXPO_PUBLIC_REVERB_HOST ?? 'localhost';
const port = Number(process.env.EXPO_PUBLIC_REVERB_PORT ?? 8080);
const tls = (process.env.EXPO_PUBLIC_REVERB_SCHEME ?? 'http') === 'https';

let client: Pusher | null = null;

function connection(): Pusher | null {
  if (!key) return null;
  client ??= new Pusher(key, {
    cluster: '',
    wsHost: host,
    wsPort: port,
    wssPort: port,
    forceTLS: tls,
    enabledTransports: ['ws', 'wss'],
    disableStats: true,
    channelAuthorization: {
      customHandler: ({ socketId, channelName }, callback) => {
        api.realtime
          .authorize(socketId, channelName)
          .then((data) => callback(null, data))
          .catch((error: unknown) => callback(error instanceof Error ? error : new Error('Could not join the live channel.'), null));
      },
    },
  });
  return client;
}

/** Signs out of the live connection, for example when the customer signs out. */
export function disconnectRealtime() {
  client?.disconnect();
  client = null;
}

/**
 * Listens to events on a private channel. `onLive` reports whether events are arriving live,
 * so the screen knows when to poll instead. Returns the unsubscribe function.
 */
export function subscribe(
  channelName: string,
  events: Record<string, (data: unknown) => void>,
  onLive: (live: boolean) => void,
): () => void {
  const pusher = connection();
  if (!pusher) {
    onLive(false);
    return () => undefined;
  }

  const name = `private-${channelName}`;
  const channel: Channel = pusher.subscribe(name);
  let subscribed = false;
  const report = () => onLive(subscribed && pusher.connection.state === 'connected');

  channel.bind('pusher:subscription_succeeded', () => {
    subscribed = true;
    report();
  });
  channel.bind('pusher:subscription_error', () => {
    subscribed = false;
    report();
  });
  for (const [event, handler] of Object.entries(events)) channel.bind(event, handler);
  pusher.connection.bind('state_change', report);
  report();

  return () => {
    pusher.connection.unbind('state_change', report);
    channel.unbind_all();
    pusher.unsubscribe(name);
  };
}
