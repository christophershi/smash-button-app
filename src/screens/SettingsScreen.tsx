import React, { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Card, Muted, PrimaryButton, Screen } from '../components/ui';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import { API_BASE_URL } from '../config';
import { colors } from '../theme';
import type { SettingsData } from '../types';
import type { RootStackParamList } from '../navigation';

export function SettingsScreen() {
  const { signOut, user } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [settings, setSettings] = useState<SettingsData>({
    notifyMatches: true,
    notifyFriendRequests: true,
    chatPurchased: false,
    chatLocked: true,
  });

  const load = useCallback(async () => {
    const result = await api.settings();
    if (result.data) {
      setSettings(result.data);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const update = async (patch: Partial<SettingsData>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    await api.updateSettings({
      notifyMatches: next.notifyMatches,
      notifyFriendRequests: next.notifyFriendRequests,
    });
  };

  const remove = () => {
    Alert.alert('Delete account', 'This removes your account and signs you out.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void api.deleteAccount().then(() => signOut()).then(() => navigation.replace('Welcome'));
        },
      },
    ]);
  };

  return (
    <Screen>
      <View style={styles.content}>
        <Text style={styles.title}>Settings</Text>
        <Muted style={{ marginTop: 6 }}>{user?.email ?? user?.displayName}</Muted>
        <Card style={{ marginTop: 22 }}>
          <View style={styles.row}>
            <Text style={styles.label}>Match notifications</Text>
            <Switch value={settings.notifyMatches} onValueChange={(value) => void update({ notifyMatches: value })} />
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Friend request notifications</Text>
            <Switch
              value={settings.notifyFriendRequests}
              onValueChange={(value) => void update({ notifyFriendRequests: value })}
            />
          </View>
        </Card>
        <Muted style={{ marginTop: 16 }}>
          Timer length is chosen when a button is created: 1, 10, 30, or 60 minutes. Notify + chat stays locked until the in-app purchase is available.
        </Muted>
        <Muted style={{ marginTop: 12, fontSize: 12 }}>API: {API_BASE_URL}</Muted>
        <View style={{ height: 24 }} />
        <PrimaryButton
          title="Sign out"
          onPress={() => {
            void signOut().then(() => navigation.replace('Welcome'));
          }}
        />
        <Pressable onPress={remove} style={{ marginTop: 16 }}>
          <Text style={styles.delete}>Delete account</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 120 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  label: { color: colors.text, fontWeight: '600', flex: 1, paddingRight: 12 },
  delete: { color: colors.danger, textAlign: 'center', fontWeight: '700' },
});
