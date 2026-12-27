import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { api } from './api';

let lastPushToken: string | null = null;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function permissionGranted(status: Notifications.NotificationPermissionsStatus) {
  if (status.granted || status.status === 'granted') {
    return true;
  }
  const ios = status.ios?.status;
  return (
    ios === Notifications.IosAuthorizationStatus.AUTHORIZED ||
    ios === Notifications.IosAuthorizationStatus.PROVISIONAL ||
    ios === Notifications.IosAuthorizationStatus.EPHEMERAL
  );
}

export function currentPushToken() {
  return lastPushToken;
}

export async function registerDevicePushToken() {
  try {
    const device = await Notifications.getDevicePushTokenAsync();
    const token = typeof device.data === 'string' ? device.data.replace(/\s+/g, '') : '';
    if (!token) {
      return;
    }
    lastPushToken = token;
    await api.savePushToken(token, Platform.OS === 'android' ? 'android' : 'ios');
  } catch {
    // Simulators and builds without APNs credentials often cannot issue a token.
  }
}

/**
 * Prompt only when iOS notification permission is currently off.
 * If it is already granted, do not show the system dialog and do not ask again.
 * A skip or denial never throws.
 */
export async function askNotificationPermissionIfOff() {
  try {
    const current = await Notifications.getPermissionsAsync();
    if (permissionGranted(current)) {
      await registerDevicePushToken();
      return true;
    }
    const requested = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });
    if (!permissionGranted(requested)) {
      return false;
    }
    await registerDevicePushToken();
    return true;
  } catch {
    return false;
  }
}

export function matchIdFromNotification(data: unknown) {
  if (!data || typeof data !== 'object') {
    return 0;
  }
  const payload = data as { matchId?: unknown; type?: unknown };
  if (payload.type && payload.type !== 'match') {
    return 0;
  }
  const matchId = Number(payload.matchId ?? 0);
  return Number.isFinite(matchId) ? matchId : 0;
}
