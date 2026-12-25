# Smash Button

React Native TypeScript app for Smash Button.

## Setup

```bash
cp .env.example .env
npm install
npx expo run:ios
```

Set `EXPO_PUBLIC_API_BASE_URL` to the Smash Button API. Local default is `http://127.0.0.1:8088`.

## Config

| Variable | Purpose |
|---|---|
| `EXPO_PUBLIC_API_BASE_URL` | API origin |
| `EXPO_PUBLIC_APPLE_CLIENT_ID` | Placeholder until Apple issues a client ID |
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | Placeholder until Google issues a client ID |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | Optional iOS Google client ID |
| `EXPO_PUBLIC_PHONE_HASH_PEPPER` | Must match the API pepper for contact hashes |

Apple and Google sign-in stay disabled until those client IDs exist. Email signup, login, and password reset work without them.

## iOS

- Bundle ID: `com.christophershiner.smashbutton`
- Team ID: `C7GM2G87P8`

Signing certificates and provisioning profiles are not included.
