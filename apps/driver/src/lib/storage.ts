import * as SecureStore from 'expo-secure-store';

// iOS and Android: the sign-in token lives in the device keychain / keystore.
export const tokenStorage = {
  get: () => SecureStore.getItemAsync('aaml-crew.token'),
  set: (token: string) => SecureStore.setItemAsync('aaml-crew.token', token),
  clear: () => SecureStore.deleteItemAsync('aaml-crew.token'),
};
