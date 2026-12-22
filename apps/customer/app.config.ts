import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * app.json plus values that come from the build environment.
 * GOOGLE_MAPS_ANDROID_KEY: Maps SDK for Android key for the booking map (iOS uses Apple Maps and needs none).
 */
export default ({ config }: ConfigContext): ExpoConfig =>
  ({
    ...config,
    android: {
      ...config.android,
      config: { ...config.android?.config, googleMaps: { apiKey: process.env.GOOGLE_MAPS_ANDROID_KEY } },
    },
  }) as ExpoConfig;
