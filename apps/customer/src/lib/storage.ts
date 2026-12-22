import * as SecureStore from 'expo-secure-store';

// iOS and Android: the sign-in token lives in the device keychain / keystore.
export const tokenStorage = {
  get: () => SecureStore.getItemAsync('aaml.token'),
  set: (token: string) => SecureStore.setItemAsync('aaml.token', token),
  clear: () => SecureStore.deleteItemAsync('aaml.token'),
};
