// Shapes returned by the AAML API (/api/v1). Keep in step with api/app/Http/Resources.

export type UserRole = 'customer' | 'driver' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  /** Drivers only. */
  on_duty?: boolean;
  created_at: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

/** Laravel's validation error body (HTTP 422). */
export interface ValidationErrorBody {
  message: string;
  errors: Record<string, string[]>;
}

export type BookingType = 'personal' | 'event';

export type BookingStatus =
  | 'requested'
  | 'declined'
  | 'quoted'
  | 'confirmed'
  | 'assigned'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Address extends LatLng {
  address: string;
}

export interface Booking {
  id: number;
  reference: string;
  type: BookingType;
  status: BookingStatus;
  status_label: string;
  pickup: Address;
  dropoff: Address | null;
  hospital?: { id: number; name: string } | null;
  starts_at: string;
  ends_at: string | null;
  ambulance_count: number;
  patient: { name: string | null; phone: string | null } | null;
  event: {
    name: string | null;
    expected_attendees: number | null;
    category?: { id: number; name: string } | null;
  } | null;
  notes: string | null;
  addons?: { id: number; name: string; quantity: number }[];
  distance_m: number | null;
  duration_s: number | null;
  quote: { amount_cents: number; currency: 'usd'; note: string | null; quoted_at: string | null } | null;
  decline_reason: string | null;
  cancel_reason: string | null;
  cancelled_at: string | null;
  can_cancel: boolean;
  /** True while the booking is quoted and waiting for the customer to pay. */
  can_pay: boolean;
  /** The payment made for this booking, if any. Open or abandoned checkouts are not included. */
  payment?: { status: 'paid' | 'refunded'; amount_cents: number; paid_at: string | null; refunded_at: string | null } | null;
  history?: { status: BookingStatus; at: string }[];
  created_at: string | null;
}

export interface Addon {
  id: number;
  name: string;
  description: string | null;
}

export interface EventCategory {
  id: number;
  name: string;
}

export interface Hospital extends LatLng {
  id: number;
  name: string;
  address: string;
}

export interface PlaceSuggestion {
  place_id: string;
  title: string;
  subtitle: string | null;
}

export interface Place extends Address {
  place_id: string;
}

/** A list response: always wrapped in `data`. */
export interface ListResponse<T> {
  data: T[];
}

/** A paginated list response (Laravel's paginator format). */
export interface Paginated<T> extends ListResponse<T> {
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  links: { next: string | null; prev: string | null };
}
