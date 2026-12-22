import type { CheckoutResult } from './checkout';

/** On the web, Checkout replaces the page and Stripe sends the customer back to /bookings/{id}?checkout=... */
export async function openCheckout(url: string): Promise<CheckoutResult> {
  window.location.assign(url);
  return 'redirected';
}

export const checkoutPlatform = 'web' as const;
