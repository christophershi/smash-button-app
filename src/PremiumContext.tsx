import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  loadAutoPress,
  loadHideMatchCount,
  saveAutoPress,
  saveHideMatchCount,
  type AutoPressPref,
} from './storage';

type PremiumContextValue = {
  /** Always false until a real StoreKit purchase can be verified. */
  premium: boolean;
  hideMatchCount: boolean;
  setHideMatchCount: (hidden: boolean) => Promise<void>;
  autoPressFor: (friendId: number) => AutoPressPref | null;
  setAutoPress: (pref: AutoPressPref) => Promise<void>;
};

const PremiumContext = createContext<PremiumContextValue | undefined>(undefined);

export function PremiumProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? 0;
  const [hideMatchCount, setHideState] = useState(false);
  const [autoPress, setAutoPressState] = useState<Record<number, AutoPressPref>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!userId) {
        setHideState(false);
        setAutoPressState({});
        return;
      }
      const [hidden, prefs] = await Promise.all([loadHideMatchCount(userId), loadAutoPress(userId)]);
      if (!cancelled) {
        setHideState(hidden);
        setAutoPressState(prefs);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const setHideMatchCount = useCallback(
    async (hidden: boolean) => {
      setHideState(hidden);
      if (userId) {
        await saveHideMatchCount(userId, hidden);
      }
    },
    [userId],
  );

  const setAutoPress = useCallback(
    async (pref: AutoPressPref) => {
      setAutoPressState((current) => ({ ...current, [pref.friendId]: pref }));
      if (userId) {
        await saveAutoPress(userId, pref);
      }
    },
    [userId],
  );

  const autoPressFor = useCallback(
    (friendId: number) => autoPress[friendId] ?? null,
    [autoPress],
  );

  const value = useMemo(
    () => ({
      premium: false,
      hideMatchCount,
      setHideMatchCount,
      autoPressFor,
      setAutoPress,
    }),
    [hideMatchCount, setHideMatchCount, autoPressFor, setAutoPress],
  );

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}

export function usePremium() {
  const value = useContext(PremiumContext);
  if (!value) {
    throw new Error('usePremium must be used within PremiumProvider');
  }
  return value;
}
