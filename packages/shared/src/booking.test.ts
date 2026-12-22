import { describe, expect, it } from 'vitest';
import { bookingRequestSchema, formatMiles, formatUsd } from './booking';

const tomorrow = new Date(Date.now() + 86_400_000).toISOString();
const later = (hours: number) => new Date(Date.now() + 86_400_000 + hours * 3_600_000).toISOString();
const pickup = { address: '100 Main Street', lat: 40.7, lng: -74 };

describe('booking request schema', () => {
  it('needs exactly one destination for patient transport', () => {
    const base = { type: 'personal' as const, pickup, starts_at: tomorrow };

    expect(bookingRequestSchema.safeParse({ ...base, dropoff: pickup }).success).toBe(true);
    expect(bookingRequestSchema.safeParse({ ...base, hospital_id: 3 }).success).toBe(true);
    expect(bookingRequestSchema.safeParse(base).success).toBe(false);
    expect(bookingRequestSchema.safeParse({ ...base, dropoff: pickup, hospital_id: 3 }).success).toBe(false);
  });

  it('checks event times', () => {
    const base = {
      type: 'event' as const,
      pickup,
      starts_at: tomorrow,
      ambulance_count: 2,
      event_category_id: 1,
      event_name: 'Concert',
    };

    expect(bookingRequestSchema.safeParse({ ...base, ends_at: later(6) }).success).toBe(true);
    expect(bookingRequestSchema.safeParse({ ...base, ends_at: later(-1) }).success).toBe(false);
    expect(bookingRequestSchema.safeParse({ ...base, ends_at: later(24 * 20) }).success).toBe(false);
  });

  it('rejects start times in the past', () => {
    const result = bookingRequestSchema.safeParse({
      type: 'personal',
      pickup,
      dropoff: pickup,
      starts_at: new Date(Date.now() - 60_000).toISOString(),
    });
    expect(result.success).toBe(false);
  });
});

describe('formatting', () => {
  it('formats money and distance', () => {
    expect(formatUsd(125050)).toBe('$1,250.50');
    expect(formatMiles(1609.344 * 3.25)).toBe('3.3 mi');
  });
});

describe('bookingRequestSchema errors', () => {
  it('reports field paths of the chosen booking type', () => {
    const result = bookingRequestSchema.safeParse({ type: 'event', starts_at: new Date(Date.now() + 3_600_000).toISOString(), ends_at: '' });
    expect(result.success).toBe(false);
    const paths = result.error!.issues.map((issue) => issue.path[0]);
    expect(paths).toEqual(expect.arrayContaining(['pickup', 'event_name', 'event_category_id', 'ambulance_count']));
  });
});
