import type { BookingRequestInput } from './booking';
import type {
  AppInfo,
  Addon,
  AuthResponse,
  AssignmentStatus,
  Booking,
  CrewTracking,
  DriverJob,
  LocationPoint,
  NotificationPage,
  EventCategory,
  Hospital,
  LatLng,
  ListResponse,
  Paginated,
  Place,
  PlaceSuggestion,
  User,
  ValidationErrorBody,
} from './types';

/** An API error with its HTTP status and, for 422 responses, the field errors. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface ApiClientOptions {
  /** For example https://api.aaml.example/api/v1 */
  baseUrl: string;
  /** Returns the stored token, if any. */
  getToken: () => string | null | Promise<string | null>;
  /** Called on 401 so the app can clear the token and show the sign-in screen. */
  onUnauthorized?: () => void;
  fetch?: typeof fetch;
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export function createApiClient(options: ApiClientOptions) {
  const doFetch = options.fetch ?? fetch;
  const baseUrl = options.baseUrl.replace(/\/+$/, '');

  async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
    const token = await options.getToken();
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await doFetch(`${baseUrl}${path}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    if (response.status === 204) return undefined as T;

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status === 401) options.onUnauthorized?.();
      const message =
        data && typeof data === 'object' && 'message' in data && typeof data.message === 'string'
          ? data.message
          : `Request failed (${response.status})`;
      const fieldErrors = response.status === 422 ? ((data as ValidationErrorBody).errors ?? {}) : {};
      throw new ApiError(response.status, message, fieldErrors);
    }

    return data as T;
  }

  return {
    auth: {
      register: (input: {
        name: string;
        email: string;
        phone: string;
        password: string;
        password_confirmation: string;
        device_name: string;
      }) => request<AuthResponse>('POST', '/auth/register', input),
      /** `role` names the app signing in, so a customer can't sign in to the driver app or the other way round. */
      login: (input: { email: string; password: string; device_name: string; role?: 'customer' | 'driver' }) =>
        request<AuthResponse>('POST', '/auth/login', input),
      logout: () => request<void>('POST', '/auth/logout'),
      forgotPassword: (email: string) => request<{ message: string }>('POST', '/auth/forgot-password', { email }),
      resetPassword: (input: { token: string; email: string; password: string; password_confirmation: string }) =>
        request<{ message: string }>('POST', '/auth/reset-password', input),
    },
    me: {
      get: () => request<User>('GET', '/me'),
      update: (input: Partial<Pick<User, 'name' | 'email' | 'phone'>>) => request<User>('PATCH', '/me', input),
      changePassword: (input: { current_password: string; password: string; password_confirmation: string }) =>
        request<void>('PUT', '/me/password', input),
      deleteAccount: () => request<void>('DELETE', '/me'),
      registerDevice: (token: string, platform: 'ios' | 'android') =>
        request<void>('POST', '/me/device-tokens', { token, platform }),
      unregisterDevice: (token: string) => request<void>('DELETE', `/me/device-tokens/${encodeURIComponent(token)}`),
    },
    appInfo: () => request<AppInfo>('GET', '/app-info'),
    lists: {
      addons: () => request<ListResponse<Addon>>('GET', '/addons'),
      eventCategories: () => request<ListResponse<EventCategory>>('GET', '/event-categories'),
      hospitals: () => request<ListResponse<Hospital>>('GET', '/hospitals'),
    },
    places: {
      autocomplete: (input: string, session?: string, near?: LatLng) =>
        request<ListResponse<PlaceSuggestion>>('GET', `/places/autocomplete?${query({ input, session, ...near })}`),
      get: (placeId: string, session?: string) =>
        request<Place>('GET', `/places/${encodeURIComponent(placeId)}?${query({ session })}`),
      estimate: (from: LatLng, to: LatLng) =>
        request<{ distance_m: number | null; duration_s: number | null }>('POST', '/bookings/estimate', { from, to }),
    },
    bookings: {
      list: (scope: 'active' | 'past' = 'active', page = 1) =>
        request<Paginated<Booking>>('GET', `/bookings?${query({ scope, page })}`),
      get: (id: number) => request<Booking>('GET', `/bookings/${id}`),
      create: (input: BookingRequestInput) => request<Booking>('POST', '/bookings', input),
      cancel: (id: number, reason?: string) => request<Booking>('POST', `/bookings/${id}/cancel`, { reason }),
      /** Returns the Stripe Checkout URL to open. "native" returns to the app through its aaml:// link. */
      checkout: (id: number, platform: 'web' | 'native') =>
        request<{ url: string }>('POST', `/bookings/${id}/checkout`, { platform }),
      /** Crews' latest positions and ETAs: the fallback when the live connection is down. */
      tracking: (id: number) => request<ListResponse<CrewTracking>>('GET', `/bookings/${id}/tracking`),
    },
    notifications: {
      /** Newest first, 20 a page. `meta.unread_count` counts every unread notification, not only this page's. */
      list: (page = 1) => request<NotificationPage>('GET', `/notifications?${query({ page })}`),
      /** Marks the given notifications read, or every one when `ids` is left out. */
      markRead: (ids?: string[]) => request<void>('POST', '/notifications/read', ids ? { ids } : {}),
    },
    realtime: {
      /** Signs a private channel subscription for the WebSocket client (Laravel Echo's authorizer). */
      authorize: (socketId: string, channelName: string) =>
        request<{ auth: string }>('POST', '/broadcasting/auth', { socket_id: socketId, channel_name: channelName }),
    },
    driver: {
      setDuty: (onDuty: boolean) => request<User>('POST', '/driver/duty', { on_duty: onDuty }),
      /** Open jobs (assigned and underway), soonest first. */
      activeJobs: () => request<ListResponse<DriverJob>>('GET', '/driver/jobs?scope=active'),
      pastJobs: (page = 1) => request<Paginated<DriverJob>>('GET', `/driver/jobs?${query({ scope: 'past', page })}`),
      job: (id: number) => request<DriverJob>('GET', `/driver/jobs/${id}`),
      /** Send the job's next_action.status. Sending the current status again changes nothing. */
      updateStatus: (id: number, status: AssignmentStatus) =>
        request<DriverJob>('POST', `/driver/jobs/${id}/status`, { status }),
      /** A batch of GPS points, oldest or newest first. Points already sent are skipped by the API. */
      sendLocations: (points: LocationPoint[]) => request<{ stored: number }>('POST', '/driver/locations', { points }),
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value));
  }
  return search.toString();
}
