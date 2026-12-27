import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as Linking from 'expo-linking';
import { api, setAuthToken } from './api';
import {
  clearPendingInvite,
  clearToken,
  getDeviceId,
  isAgeBlocked,
  isOnboarded,
  loadPendingDob,
  loadPendingInvite,
  loadToken,
  savePendingDob,
  savePendingInvite,
  saveToken,
  setAgeBlocked,
  setOnboarded,
} from './storage';
import type { UserProfile } from './types';
import { inviteTokenFromUrl } from './utils';
import { currentPushToken } from './push';

type SignupDraft = {
  dateOfBirth: string;
  confirmed18: boolean;
};

type AuthContextValue = {
  ready: boolean;
  user: UserProfile | null;
  token: string | null;
  ageBlocked: boolean;
  onboarded: boolean;
  draft: SignupDraft | null;
  pendingInvite: string | null;
  inviteError: string | null;
  setDraft: (draft: SignupDraft | null) => void;
  markAgeBlocked: () => Promise<void>;
  applySession: (profile: UserProfile) => Promise<void>;
  refreshUser: () => Promise<void>;
  finishOnboarding: () => Promise<void>;
  signOut: () => Promise<void>;
  setInviteError: (message: string | null) => void;
  consumeInvite: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ageBlocked, setAgeBlockedState] = useState(false);
  const [onboarded, setOnboardedState] = useState(false);
  const [draft, setDraftState] = useState<SignupDraft | null>(null);
  const [pendingInvite, setPendingInvite] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);

  const applySession = useCallback(async (profile: UserProfile) => {
    if (!profile.token) {
      return;
    }
    await saveToken(profile.token);
    setAuthToken(profile.token);
    setToken(profile.token);
    setUser(profile);
  }, []);

  const refreshUser = useCallback(async () => {
    const result = await api.load();
    if (result.success && result.data) {
      setUser((current) => (current ? { ...current, ...result.data } : result.data ?? null));
    }
  }, []);

  const finishOnboarding = useCallback(async () => {
    await setOnboarded(true);
    setOnboardedState(true);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api.logout(currentPushToken());
    } catch {
      // Session is cleared locally even if the API is unreachable.
    }
    await clearToken();
    await setOnboarded(false);
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setOnboardedState(false);
  }, []);

  const markAgeBlocked = useCallback(async () => {
    await setAgeBlocked(true);
    setAgeBlockedState(true);
  }, []);

  const setDraft = useCallback((next: SignupDraft | null) => {
    setDraftState(next);
    if (next) {
      void savePendingDob(next.dateOfBirth);
    }
  }, []);

  const consumeInvite = useCallback(async () => {
    const stored = pendingInvite ?? (await loadPendingInvite());
    if (!stored || !token) {
      return;
    }
    const result = await api.redeemInvite(stored);
    await clearPendingInvite();
    setPendingInvite(null);
    if (!result.success) {
      setInviteError(result.error ?? 'Invite link didn’t work');
    }
  }, [pendingInvite, token]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [savedToken, blocked, done, dob, invite] = await Promise.all([
        loadToken(),
        isAgeBlocked(),
        isOnboarded(),
        loadPendingDob(),
        loadPendingInvite(),
      ]);
      if (cancelled) {
        return;
      }
      setAgeBlockedState(blocked);
      setOnboardedState(done);
      if (dob) {
        setDraftState({ dateOfBirth: dob, confirmed18: true });
      }
      if (invite) {
        setPendingInvite(invite);
      }
      if (savedToken) {
        setAuthToken(savedToken);
        setToken(savedToken);
        const loaded = await api.load();
        if (loaded.success && loaded.data) {
          setUser(loaded.data);
        } else {
          await clearToken();
          setAuthToken(null);
          setToken(null);
        }
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleUrl = async (url: string | null) => {
      if (!url) {
        return;
      }
      const invite = inviteTokenFromUrl(url);
      if (invite) {
        await savePendingInvite(invite);
        setPendingInvite(invite);
      }
    };
    void Linking.getInitialURL().then(handleUrl);
    const sub = Linking.addEventListener('url', (event) => {
      void handleUrl(event.url);
    });
    return () => sub.remove();
  }, []);

  const value = useMemo(
    () => ({
      ready,
      user,
      token,
      ageBlocked,
      onboarded,
      draft,
      pendingInvite,
      inviteError,
      setDraft,
      markAgeBlocked,
      applySession,
      refreshUser,
      finishOnboarding,
      signOut,
      setInviteError,
      consumeInvite,
    }),
    [
      ready,
      user,
      token,
      ageBlocked,
      onboarded,
      draft,
      pendingInvite,
      inviteError,
      setDraft,
      markAgeBlocked,
      applySession,
      refreshUser,
      finishOnboarding,
      signOut,
      consumeInvite,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return value;
}

export async function deviceId() {
  return getDeviceId();
}
