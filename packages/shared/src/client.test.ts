import { describe, expect, it, vi } from 'vitest';
import { ApiError, createApiClient } from './client';
import { registerSchema } from './schemas';

function jsonResponse(status: number, body: unknown): Response {
  return new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('api client', () => {
  it('sends the token and parses JSON', async () => {
    const fetch = vi.fn(async () => jsonResponse(200, { id: 1, name: 'Jane' }));
    const api = createApiClient({ baseUrl: 'https://api.test/api/v1/', getToken: () => 'abc', fetch });

    await expect(api.me.get()).resolves.toMatchObject({ id: 1 });
    expect(fetch).toHaveBeenCalledWith(
      'https://api.test/api/v1/me',
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: 'Bearer abc' }) }),
    );
  });

  it('turns 422 responses into field errors', async () => {
    const fetch = vi.fn(async () => jsonResponse(422, { message: 'Invalid', errors: { email: ['Taken'] } }));
    const api = createApiClient({ baseUrl: 'https://api.test', getToken: () => null, fetch });

    const error = await api.auth.login({ email: 'a@b.co', password: 'x', device_name: 'd' }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).fieldErrors).toEqual({ email: ['Taken'] });
  });

  it('moves a driver job to its next status', async () => {
    const fetch = vi.fn(async () => jsonResponse(200, { id: 3, status: 'en_route' }));
    const api = createApiClient({ baseUrl: 'https://api.test', getToken: () => 'abc', fetch });

    await expect(api.driver.updateStatus(3, 'en_route')).resolves.toMatchObject({ status: 'en_route' });
    expect(fetch).toHaveBeenCalledWith(
      'https://api.test/driver/jobs/3/status',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ status: 'en_route' }) }),
    );
  });

  it('sends a batch of GPS points', async () => {
    const fetch = vi.fn(async () => jsonResponse(200, { stored: 2 }));
    const api = createApiClient({ baseUrl: 'https://api.test', getToken: () => 'abc', fetch });
    const points = [
      { lat: 40.01, lng: -74, recorded_at: '2026-12-22T10:00:00Z' },
      { lat: 40.02, lng: -74, heading: 90, recorded_at: '2026-12-22T10:00:05Z' },
    ];

    await expect(api.driver.sendLocations(points)).resolves.toEqual({ stored: 2 });
    expect(fetch).toHaveBeenCalledWith(
      'https://api.test/driver/locations',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ points }) }),
    );
  });

  it('signs a private channel subscription with the user\'s token', async () => {
    const fetch = vi.fn(async () => jsonResponse(200, { auth: 'key:signature' }));
    const api = createApiClient({ baseUrl: 'https://api.test', getToken: () => 'abc', fetch });

    await expect(api.realtime.authorize('1.2', 'private-booking.7')).resolves.toEqual({ auth: 'key:signature' });
    expect(fetch).toHaveBeenCalledWith(
      'https://api.test/broadcasting/auth',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ socket_id: '1.2', channel_name: 'private-booking.7' }),
        headers: expect.objectContaining({ Authorization: 'Bearer abc' }),
      }),
    );
  });

  it('marks notifications read, all of them when no ids are given', async () => {
    const fetch = vi.fn(async () => new Response(null, { status: 204 }));
    const api = createApiClient({ baseUrl: 'https://api.test', getToken: () => 'abc', fetch });

    await api.notifications.markRead(['a1']);
    await api.notifications.markRead();
    expect(fetch).toHaveBeenNthCalledWith(1, 'https://api.test/notifications/read', expect.objectContaining({ body: JSON.stringify({ ids: ['a1'] }) }));
    expect(fetch).toHaveBeenNthCalledWith(2, 'https://api.test/notifications/read', expect.objectContaining({ body: JSON.stringify({}) }));
  });

  it('asks for a checkout URL for the given platform', async () => {
    const fetch = vi.fn(async () => jsonResponse(200, { url: 'https://checkout.stripe.com/c/pay/cs_1' }));
    const api = createApiClient({ baseUrl: 'https://api.test', getToken: () => 'abc', fetch });

    await expect(api.bookings.checkout(7, 'native')).resolves.toEqual({ url: 'https://checkout.stripe.com/c/pay/cs_1' });
    expect(fetch).toHaveBeenCalledWith(
      'https://api.test/bookings/7/checkout',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ platform: 'native' }) }),
    );
  });

  it('reports 401 so the app can sign out', async () => {
    const onUnauthorized = vi.fn();
    const fetch = vi.fn(async () => jsonResponse(401, { message: 'Unauthenticated.' }));
    const api = createApiClient({ baseUrl: 'https://api.test', getToken: () => 'old', onUnauthorized, fetch });

    await expect(api.me.get()).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('handles 204 responses', async () => {
    const fetch = vi.fn(async () => new Response(null, { status: 204 }));
    const api = createApiClient({ baseUrl: 'https://api.test', getToken: () => 'abc', fetch });

    await expect(api.auth.logout()).resolves.toBeUndefined();
  });
});

describe('register schema', () => {
  it('matches the API password rules and normalises the email', () => {
    const base = { name: 'Jane', email: ' Jane@Example.com ', phone: '+1555', password_confirmation: 'secret123' };

    expect(registerSchema.safeParse({ ...base, password: 'secret123' }).data?.email).toBe('jane@example.com');
    expect(registerSchema.safeParse({ ...base, password: 'short1', password_confirmation: 'short1' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: 'nonumbers', password_confirmation: 'nonumbers' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: 'secret124' }).success).toBe(false);
  });
});
