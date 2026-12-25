export type UserProfile = {
  id: number;
  email?: string | null;
  displayName: string;
  avatarUrl?: string | null;
  socialPlatform?: string;
  notifyMatches?: boolean;
  notifyFriendRequests?: boolean;
  chatPurchased?: boolean;
  hasPhone?: boolean;
  createdAt?: string;
  token?: string;
  action?: string;
};

export type Friend = {
  id: number;
  displayName: string;
  avatarUrl?: string | null;
  friendshipId: number;
  buttonCount: number;
  /** Mutual match total, if the API returns it. Never a one-sided press count. */
  matchCount?: number | null;
  hideMatchCount?: boolean;
};

export type FriendRequest = {
  id: number;
  displayName: string;
  avatarUrl?: string | null;
  requestId: number;
  source: string;
  createdAt: string;
};

export type FriendRequests = {
  incoming: FriendRequest[];
  outgoing: FriendRequest[];
};

export type SmashButton = {
  id: number;
  label: string;
  windowSeconds: number;
  behavior: 'notify_only' | 'notify_chat' | string;
  isDefault: boolean;
  canEditLabel: boolean;
  canDelete: boolean;
  chatLocked: boolean;
};

export type MatchItem = {
  id: number;
  buttonId: number;
  label: string;
  behavior: string;
  chatEnabled: boolean;
  createdAt: string;
  friend: {
    id: number;
    displayName: string;
    avatarUrl?: string | null;
  };
};

export type ContactMatch = {
  id: number;
  displayName: string;
  avatarUrl?: string | null;
  alreadyFriend: boolean;
  requestPending: boolean;
};

export type AppNotification = {
  id: number;
  type: string;
  body: string;
  payload: Record<string, unknown> | null;
  createdAt: string;
  readAt: string | null;
};

export type SettingsData = {
  notifyMatches: boolean;
  notifyFriendRequests: boolean;
  chatPurchased: boolean;
  chatLocked: boolean;
};

export type ApiResult<T> = {
  success: boolean;
  data?: T;
  error?: string;
  blocked?: boolean;
  code?: string;
  locked?: boolean;
};

export type WindowOption = {
  seconds: number;
  label: string;
};

export const WINDOW_OPTIONS: WindowOption[] = [
  { seconds: 60, label: '1 min' },
  { seconds: 600, label: '10 min' },
  { seconds: 1800, label: '30 min' },
  { seconds: 3600, label: '1 hour' },
];

export function windowLabel(seconds: number): string {
  const found = WINDOW_OPTIONS.find((item) => item.seconds === seconds);
  if (found) {
    return found.label;
  }
  if (seconds % 3600 === 0) {
    const hours = seconds / 3600;
    return hours === 1 ? '1 hour' : `${hours} hours`;
  }
  return `${Math.round(seconds / 60)} min`;
}

export function behaviorLabel(behavior: string): string {
  return behavior === 'notify_chat' ? 'Notify + chat' : 'Notify only';
}
