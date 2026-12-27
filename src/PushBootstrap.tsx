import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { api } from './api';
import { useAuth } from './AuthContext';
import { navigationRef } from './navigationRef';
import { askNotificationPermissionIfOff, matchIdFromNotification } from './push';

async function openMatch(matchId: number) {
  if (!matchId || !navigationRef.isReady()) {
    return;
  }
  const result = await api.matches();
  const found = result.data?.find((item) => item.id === matchId);
  if (!found) {
    return;
  }
  navigationRef.navigate('Match', {
    matchId: found.id,
    friendId: found.friend.id,
    friendName: found.friend.displayName,
    label: found.label,
  });
}

export function PushBootstrap() {
  const { ready, user, token } = useAuth();
  const askedForSession = useRef(false);
  const signedIn = Boolean(ready && user && token);

  useEffect(() => {
    if (!signedIn) {
      askedForSession.current = false;
      return;
    }
    if (askedForSession.current) {
      return;
    }
    askedForSession.current = true;
    // First authenticated screen after signup, login, or session restore.
    // Ask only when notification permission is currently off.
    void askNotificationPermissionIfOff();
  }, [signedIn]);

  useEffect(() => {
    if (!signedIn) {
      return;
    }

    const handle = (response: Notifications.NotificationResponse | null) => {
      const matchId = matchIdFromNotification(response?.notification.request.content.data);
      if (matchId) {
        void openMatch(matchId);
      }
    };

    void Notifications.getLastNotificationResponseAsync().then(handle);
    const sub = Notifications.addNotificationResponseReceivedListener(handle);
    return () => sub.remove();
  }, [signedIn]);

  return null;
}
