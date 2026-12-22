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
  quote: {
    amount_cents: number;
    currency: 'usd';
    note: string | null;
    quoted_at: string | null;
    /** After this time the quote can't be paid and AAML sends a new one. Null means it doesn't expire. */
    expires_at: string | null;
    expired: boolean;
  } | null;
  decline_reason: string | null;
  cancel_reason: string | null;
  cancelled_at: string | null;
  can_cancel: boolean;
  /** True while the booking is quoted, the quote hasn't expired and it is waiting for the customer to pay. */
  can_pay: boolean;
  /** The payment made for this booking, if any. Open or abandoned checkouts are not included. */
  payment?: { status: 'paid' | 'refunded'; amount_cents: number; paid_at: string | null; refunded_at: string | null } | null;
  /** The crews on this booking, with each driver's first name. Only on the booking detail. */
  crew?: CrewSummary[];
  history?: { status: BookingStatus; at: string }[];
  created_at: string | null;
}

export type AssignmentStatus = 'assigned' | 'en_route' | 'on_scene' | 'transporting' | 'completed' | 'cancelled';

export interface CrewSummary {
  call_sign: string;
  driver_name: string;
  status: AssignmentStatus;
  status_label: string;
}

/** Where a crew is and when it should arrive. Position and ETA are only shared while the crew is on the job. */
export interface CrewTracking {
  assignment_id: number;
  booking_id: number;
  call_sign: string;
  driver_name: string;
  status: AssignmentStatus;
  status_label: string;
  position: { lat: number; lng: number; heading: number | null; speed: number | null; recorded_at: string } | null;
  /** Worked out at most once a minute. `target` is where the crew is heading on this leg of the job. */
  eta: { target: 'pickup' | 'dropoff'; seconds: number; distance_m: number; updated_at: string } | null;
}

/** One GPS reading from the driver's phone. */
export interface LocationPoint {
  lat: number;
  lng: number;
  heading?: number | null;
  speed?: number | null;
  accuracy?: number | null;
  /** ISO 8601, when the phone took the reading. */
  recorded_at: string;
}

/** A driver's job: one assignment and the booking details the crew needs. */
export interface DriverJob {
  id: number;
  status: AssignmentStatus;
  status_label: string;
  /** What the driver can tap next, or null once the job is finished. */
  next_action: { status: AssignmentStatus; label: string } | null;
  /** Why the job can't start yet, if it can't. */
  blocked_reason: string | null;
  started_at: string | null;
  completed_at: string | null;
  ambulance: { id: number; call_sign: string; plate_number: string; type: string | null };
  booking: {
    id: number;
    reference: string;
    type: BookingType;
    status: BookingStatus;
    starts_at: string;
    ends_at: string | null;
    ambulance_count: number;
    pickup: Address;
    dropoff: Address | null;
    hospital: { name: string; phone: string | null } | null;
    /** Contact details are null once the job is finished. */
    customer: { name: string; phone: string | null } | null;
    patient: { name: string | null; phone: string | null } | null;
    event: { name: string | null; category: string | null; expected_attendees: number | null } | null;
    notes: string | null;
    addons: { name: string; quantity: number }[];
    cancel_reason: string | null;
  };
  /** The other crews on the booking. Only on the job detail. */
  crew?: CrewSummary[];
  history?: { status: AssignmentStatus; at: string; note: string | null }[];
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
/** An entry in the in-app notification list. Tapping it opens `booking_id` (customer) or `assignment_id` (driver). */
export interface AppNotification {
  id: string;
  kind: string | null;
  title: string;
  body: string;
  booking_id: number | null;
  assignment_id: number | null;
  read_at: string | null;
  created_at: string;
}

export interface NotificationPage extends Omit<Paginated<AppNotification>, 'meta'> {
  meta: Paginated<AppNotification>['meta'] & { unread_count: number };
}

export interface Paginated<T> extends ListResponse<T> {
  meta: { current_page: number; last_page: number; per_page: number; total: number };
  links: { next: string | null; prev: string | null };
}

/** Company details and legal text, edited by admins on the Settings page. Public. */
export interface AppInfo {
  company_name: string;
  contact_email: string | null;
  contact_phone: string | null;
  terms: string | null;
  privacy: string | null;
}
