/** The web build has no push: customers get email and the in-app list. See push.ts. */

export interface PushData {
  kind?: string;
  booking_id?: number;
  assignment_id?: number;
}

export async function registerForPush(_ask: boolean): Promise<'registered' | 'denied' | 'unavailable'> {
  return 'unavailable';
}

export async function unregisterPush() {}

export function usePushHandlers(_onReceive: (data: PushData) => void, _onOpen: (data: PushData) => void) {}
