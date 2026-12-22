import type { LatLng } from '@aaml/shared';
import { Linking, Platform } from 'react-native';

/**
 * Opens turn-by-turn directions in the phone's maps app: Apple Maps on iOS, Google Maps elsewhere.
 * Coordinates are used rather than the address so the pin is exact.
 */
export function openDirections(to: LatLng) {
  const destination = `${to.lat},${to.lng}`;
  const url =
    Platform.OS === 'ios'
      ? `https://maps.apple.com/?daddr=${destination}&dirflg=d`
      : `https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=driving`;
  void Linking.openURL(url);
}

export function call(phone: string) {
  void Linking.openURL(`tel:${phone.replace(/[^\d+]/g, '')}`);
}
