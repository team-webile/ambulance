import * as SecureStore from 'expo-secure-store';

// iOS and Android: the sign-in token lives in the device keychain / keystore.
// Readable after the first unlock, so location updates can be sent while the phone is locked in a pocket.
const options = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK };

export const tokenStorage = {
  get: () => SecureStore.getItemAsync('aaml-crew.token', options),
  set: (token: string) => SecureStore.setItemAsync('aaml-crew.token', token, options),
  clear: () => SecureStore.deleteItemAsync('aaml-crew.token', options),
};
