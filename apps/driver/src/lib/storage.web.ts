// Web: expo-secure-store doesn't run in browsers, so the token goes in localStorage.
// It is readable by scripts on this origin, so the web build must never load third-party scripts.
export const tokenStorage = {
  get: async () => globalThis.localStorage?.getItem('aaml-crew.token') ?? null,
  set: async (token: string) => globalThis.localStorage?.setItem('aaml-crew.token', token),
  clear: async () => globalThis.localStorage?.removeItem('aaml-crew.token'),
};
