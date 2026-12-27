import { API_BASE_URL } from './config';
import type {
  ApiResult,
  AppNotification,
  ContactMatch,
  Friend,
  FriendRequests,
  MatchItem,
  SettingsData,
  SmashButton,
  UserProfile,
} from './types';

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; auth?: boolean } = {},
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (options.auth !== false && authToken) {
    headers.Authorization = authToken;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
    const json = (await response.json()) as ApiResult<T>;
    if (!json || typeof json !== 'object') {
      return { success: false, error: 'Unexpected response' };
    }
    return json;
  } catch {
    return { success: false, error: 'Unable to reach Smash Button' };
  }
}

export const api = {
  ageCheck(body: { dateOfBirth: string; confirmed18: boolean; deviceId: string }) {
    return request<{ adult: boolean }>('/user/agecheck', { method: 'POST', body, auth: false });
  },
  signup(body: Record<string, unknown>) {
    return request<UserProfile>('/user/signup', { method: 'POST', body, auth: false });
  },
  login(body: Record<string, unknown>) {
    return request<UserProfile>('/user/login', { method: 'POST', body, auth: false });
  },
  passwordReset(email: string) {
    return request<undefined>('/user/passwordreset', { method: 'POST', body: { email }, auth: false });
  },
  passwordUpdate(resetToken: string, newPassword: string) {
    return request<UserProfile>('/user/passwordupdate', {
      method: 'POST',
      body: { resetToken, newPassword },
      auth: false,
    });
  },
  load() {
    return request<UserProfile>('/app/load');
  },
  notifications() {
    return request<AppNotification[]>('/app/notifications');
  },
  profile() {
    return request<UserProfile>('/user/profile');
  },
  updateProfile(body: { displayName?: string; avatarUrl?: string }) {
    return request<UserProfile>('/user/profile', { method: 'POST', body });
  },
  updatePhone(phone: string) {
    return request<{ hasPhone: boolean }>('/user/phone', { method: 'POST', body: { phone } });
  },
  logout(pushToken?: string | null) {
    return request<undefined>('/user/logout', {
      method: 'POST',
      body: pushToken ? { pushToken } : {},
    });
  },
  savePushToken(token: string, platform: 'ios' | 'android') {
    return request<{ saved: boolean }>('/user/pushtoken', {
      method: 'POST',
      body: { token, platform },
    });
  },
  deleteAccount() {
    return request<undefined>('/user/delete', { method: 'POST' });
  },
  friends() {
    return request<Friend[]>('/friends');
  },
  friendRequests() {
    return request<FriendRequests>('/friends/requests');
  },
  matchContacts(hashes: string[]) {
    return request<ContactMatch[]>('/friends/contacts', { method: 'POST', body: { hashes } });
  },
  requestFriend(userId: number) {
    return request<{ status: string }>('/friends/request', { method: 'POST', body: { userId } });
  },
  acceptFriend(userId: number) {
    return request<{ status: string }>('/friends/accept', { method: 'POST', body: { userId } });
  },
  denyFriend(userId: number) {
    return request<{ status: string }>('/friends/deny', { method: 'POST', body: { userId } });
  },
  createInvite() {
    return request<{ token: string; url: string; expiresInHours: number }>('/friends/invite', {
      method: 'POST',
    });
  },
  redeemInvite(token: string) {
    return request<{ status: string; friendId?: number }>('/friends/inviteredeem', {
      method: 'POST',
      body: { token },
    });
  },
  unfriend(userId: number) {
    return request<undefined>('/friends/unfriend', { method: 'POST', body: { userId } });
  },
  block(userId: number) {
    return request<undefined>('/friends/block', { method: 'POST', body: { userId } });
  },
  report(userId: number, reason: string, details: string) {
    return request<undefined>('/friends/report', {
      method: 'POST',
      body: { userId, reason, details },
    });
  },
  buttons(friendId: number) {
    return request<SmashButton[]>(`/buttons?friendId=${friendId}`);
  },
  addButton(body: {
    friendId: number;
    label: string;
    windowSeconds: number;
    behavior: string;
  }) {
    return request<SmashButton>('/buttons/add', { method: 'POST', body });
  },
  smash(friendId: number, buttonId: number) {
    return request<{ matched: boolean; matchId?: number; chatEnabled?: boolean }>(
      '/buttons/smash',
      { method: 'POST', body: { friendId, buttonId } },
    );
  },
  updateLabel(buttonId: number, label: string) {
    return request<{ id: number; label: string }>('/buttons/label', {
      method: 'POST',
      body: { buttonId, label },
    });
  },
  deleteButton(friendId: number, buttonId: number) {
    return request<undefined>('/buttons/delete', { method: 'POST', body: { friendId, buttonId } });
  },
  hideButton(friendId: number, buttonId: number) {
    return request<undefined>('/buttons/hide', { method: 'POST', body: { friendId, buttonId } });
  },
  matches() {
    return request<MatchItem[]>('/matches');
  },
  hideMatch(matchId: number) {
    return request<undefined>('/matches/hide', { method: 'POST', body: { matchId } });
  },
  settings() {
    return request<SettingsData>('/settings');
  },
  updateSettings(body: { notifyMatches?: boolean; notifyFriendRequests?: boolean }) {
    return request<UserProfile>('/settings', { method: 'POST', body });
  },
};
