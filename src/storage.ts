import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'smash.token';
const DEVICE_KEY = 'smash.deviceId';
const AGE_BLOCK_KEY = 'smash.ageBlocked';
const ONBOARD_KEY = 'smash.onboarded';
const DOB_KEY = 'smash.pendingDob';
const INVITE_KEY = 'smash.pendingInvite';

export type AutoPressPref = {
  friendId: number;
  buttonId: number;
  enabled: boolean;
};

function hideKey(userId: number) {
  return `smash.hideMatchCount.${userId}`;
}

function autoPressKey(userId: number) {
  return `smash.autoPress.${userId}`;
}

export async function saveToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function loadToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function getDeviceId() {
  const existing = await AsyncStorage.getItem(DEVICE_KEY);
  if (existing) {
    return existing;
  }
  const created = `ios-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  await AsyncStorage.setItem(DEVICE_KEY, created);
  return created;
}

export async function setAgeBlocked(blocked: boolean) {
  if (blocked) {
    await AsyncStorage.setItem(AGE_BLOCK_KEY, '1');
  } else {
    await AsyncStorage.removeItem(AGE_BLOCK_KEY);
  }
}

export async function isAgeBlocked() {
  return (await AsyncStorage.getItem(AGE_BLOCK_KEY)) === '1';
}

export async function setOnboarded(done: boolean) {
  if (done) {
    await AsyncStorage.setItem(ONBOARD_KEY, '1');
  } else {
    await AsyncStorage.removeItem(ONBOARD_KEY);
  }
}

export async function isOnboarded() {
  return (await AsyncStorage.getItem(ONBOARD_KEY)) === '1';
}

export async function savePendingDob(dateOfBirth: string) {
  await AsyncStorage.setItem(DOB_KEY, dateOfBirth);
}

export async function loadPendingDob() {
  return AsyncStorage.getItem(DOB_KEY);
}

export async function savePendingInvite(token: string) {
  await AsyncStorage.setItem(INVITE_KEY, token);
}

export async function loadPendingInvite() {
  return AsyncStorage.getItem(INVITE_KEY);
}

export async function clearPendingInvite() {
  await AsyncStorage.removeItem(INVITE_KEY);
}

export async function saveHideMatchCount(userId: number, hidden: boolean) {
  await AsyncStorage.setItem(hideKey(userId), hidden ? '1' : '0');
}

export async function loadHideMatchCount(userId: number) {
  return (await AsyncStorage.getItem(hideKey(userId))) === '1';
}

export async function saveAutoPress(userId: number, pref: AutoPressPref) {
  const current = await loadAutoPress(userId);
  current[pref.friendId] = pref;
  await AsyncStorage.setItem(autoPressKey(userId), JSON.stringify(current));
}

export async function loadAutoPress(userId: number): Promise<Record<number, AutoPressPref>> {
  const raw = await AsyncStorage.getItem(autoPressKey(userId));
  if (!raw) {
    return {};
  }
  try {
    const parsed = JSON.parse(raw) as Record<string, AutoPressPref>;
    const out: Record<number, AutoPressPref> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (value && typeof value.friendId === 'number' && typeof value.buttonId === 'number') {
        out[Number(key)] = value;
      }
    }
    return out;
  } catch {
    return {};
  }
}
