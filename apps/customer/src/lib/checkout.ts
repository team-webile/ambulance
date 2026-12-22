import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

export type CheckoutResult = 'success' | 'cancelled' | 'redirected';

/**
 * Opens Stripe Checkout in an in-app browser. Stripe returns through the API to
 * aaml://bookings/{id}?checkout=..., which closes the browser. The web version is checkout.web.ts.
 *
 * "success" only means the customer finished Checkout. The booking is confirmed when the
 * Stripe webhook reaches the API, so the caller still waits for the booking status to change.
 */
export async function openCheckout(url: string): Promise<CheckoutResult> {
  const result = await WebBrowser.openAuthSessionAsync(url, 'aaml://');
  if (result.type !== 'success') return 'cancelled';

  return Linking.parse(result.url).queryParams?.checkout === 'success' ? 'success' : 'cancelled';
}

export const checkoutPlatform = 'native' as const;
