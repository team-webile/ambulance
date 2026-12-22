import { z } from 'zod';

// The booking request form. Mirrors api/app/Http/Requests/Api/V1/StoreBookingRequest.php.

const address = z.object({
  address: z.string().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

const addonChoice = z.object({ id: z.number().int(), quantity: z.number().int().min(1).max(10).optional() });

const inFuture = (value: string) => new Date(value).getTime() > Date.now();
const MAX_EVENT_MS = 14 * 24 * 60 * 60 * 1000;

export const personalBookingSchema = z
  .object({
    type: z.literal('personal'),
    pickup: address,
    dropoff: address.nullable().optional(),
    hospital_id: z.number().int().nullable().optional(),
    starts_at: z.string().refine(inFuture, 'Pick a time in the future.'),
    patient_name: z.string().max(255).optional(),
    patient_phone: z.string().max(32).optional(),
    notes: z.string().max(2000).optional(),
    addons: z.array(addonChoice).max(20).optional(),
  })
  .refine((b) => Boolean(b.dropoff) !== Boolean(b.hospital_id), {
    message: 'Choose where the patient is going: an address or a hospital.',
    path: ['dropoff'],
  });

export const eventBookingSchema = z
  .object({
    type: z.literal('event'),
    pickup: address,
    starts_at: z.string().refine(inFuture, 'Pick a time in the future.'),
    ends_at: z.string(),
    ambulance_count: z.number().int().min(1, 'At least one ambulance.').max(20, 'Up to 20 ambulances.'),
    event_category_id: z.number({ message: 'Choose a category.' }).int(),
    event_name: z.string().trim().min(1, 'Enter the event name.').max(255),
    expected_attendees: z.number().int().min(1).max(1_000_000).optional(),
    notes: z.string().max(2000).optional(),
    addons: z.array(addonChoice).max(20).optional(),
  })
  .refine((b) => new Date(b.ends_at) > new Date(b.starts_at), {
    message: 'The end time must be after the start time.',
    path: ['ends_at'],
  })
  .refine((b) => new Date(b.ends_at).getTime() - new Date(b.starts_at).getTime() <= MAX_EVENT_MS, {
    message: 'Event cover can be booked for up to 14 days at a time.',
    path: ['ends_at'],
  });

// Discriminated on `type`, so errors come back with the field paths of the matching booking type.
export const bookingRequestSchema = z.discriminatedUnion('type', [personalBookingSchema, eventBookingSchema]);

export type PersonalBookingInput = z.infer<typeof personalBookingSchema>;
export type EventBookingInput = z.infer<typeof eventBookingSchema>;
export type BookingRequestInput = z.infer<typeof bookingRequestSchema>;

/** "$1,250.50" from cents. */
export function formatUsd(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

/** "3.2 mi" from meters. */
export function formatMiles(meters: number): string {
  return `${(meters / 1609.344).toFixed(1)} mi`;
}
