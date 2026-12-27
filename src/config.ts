/**
 * Runtime configuration. Values come from EXPO_PUBLIC_* env vars so the
 * API host and social client IDs can change without a code edit.
 *
 * Apple and Google client IDs are placeholders until those credentials exist.
 * Do not put client secrets in the app.
 */
export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://127.0.0.1:8088'
).replace(/\/$/, '');

/** Placeholder. Leave empty until an Apple Services ID or the bundle ID is configured on the API. */
export const APPLE_CLIENT_ID = process.env.EXPO_PUBLIC_APPLE_CLIENT_ID ?? '';

/** Placeholder. Leave empty until a Google OAuth client ID is issued. */
export const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? '';

/** Optional iOS Google client ID. Placeholder until issued. */
export const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '';

/**
 * Must match the API PHONE_HASH_PEPPER so contact hashes line up.
 * This is not a login secret. Override per environment.
 */
export const PHONE_HASH_PEPPER = process.env.EXPO_PUBLIC_PHONE_HASH_PEPPER ?? '';

export const TERMS_URL = process.env.EXPO_PUBLIC_TERMS_URL ?? 'https://smashbutton.app/terms';
export const PRIVACY_URL = process.env.EXPO_PUBLIC_PRIVACY_URL ?? 'https://smashbutton.app/privacy';

export const APPLE_SIGN_IN_CONFIGURED = APPLE_CLIENT_ID.length > 0;
export const GOOGLE_SIGN_IN_CONFIGURED =
  GOOGLE_CLIENT_ID.length > 0 || GOOGLE_IOS_CLIENT_ID.length > 0;
