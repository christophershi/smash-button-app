import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Avatar, Card, Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { useAuth } from '../AuthContext';
import { usePremium } from '../PremiumContext';
import { api } from '../api';
import { API_BASE_URL } from '../config';
import { PREMIUM_PRICE } from '../premium';
import { colors } from '../theme';
import type { SettingsData } from '../types';
import type { RootStackParamList } from '../navigation';

export function SettingsScreen() {
  const { signOut, user } = useAuth();
  const { premium, hideMatchCount, setHideMatchCount } = usePremium();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [matchCount, setMatchCount] = useState<number | null>(null);
  const [settings, setSettings] = useState<SettingsData>({
    notifyMatches: true,
    notifyFriendRequests: true,
    chatPurchased: false,
    chatLocked: true,
  });

  const load = useCallback(async () => {
    const [settingsResult, matchesResult] = await Promise.all([api.settings(), api.matches()]);
    if (settingsResult.data) {
      setSettings(settingsResult.data);
    }
    if (matchesResult.success && matchesResult.data) {
      // GET /matches returns mutual matches only. One-sided presses are never listed.
      setMatchCount(matchesResult.data.length);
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

  const onHideToggle = (value: boolean) => {
    if (!premium) {
      navigation.navigate('Premium');
      return;
    }
    void setHideMatchCount(value);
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

  const countLabel = matchCount === null ? '—' : String(matchCount);
  const subtitle = !premium
    ? 'This is how friends see you.'
    : hideMatchCount
      ? 'You chose to hide your match count. Friends see Hidden.'
      : 'Premium is on. Your match count stays visible until you hide it.';
  const caption = !premium
    ? `Friends see ${countLabel}. The hide toggle is off and locked until Premium.`
    : hideMatchCount
      ? `Hide is on. You still see ${countLabel}. Friends see Hidden, not the number. Turn the toggle off to show the count again.`
      : `Hide is off. Friends see ${countLabel}. Turn the toggle on only if you want to hide the count.`;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <Pill label="Edit" onPress={() => navigation.navigate('ProfileSetup', { edit: true })} />
        </View>
        <View style={styles.identity}>
          <Avatar name={user?.displayName ?? 'You'} size={76} seed={user?.id ?? 1} />
          <Text style={styles.name}>{user?.displayName ?? 'You'}</Text>
          <Muted style={{ textAlign: 'center', marginTop: 4 }}>{subtitle}</Muted>
        </View>

        <View style={[styles.matchBox, hideMatchCount && premium && styles.matchBoxOn]}>
          <View style={styles.bolt}>
            <Text style={{ color: '#ff7aa8', fontSize: 18 }}>⚡</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.matchLabel}>BUTTON MATCHES</Text>
            <Text style={styles.matchCount}>{countLabel}</Text>
          </View>
          {!premium ? (
            <Pressable style={styles.lockPill} onPress={() => navigation.navigate('Premium')}>
              <Text style={styles.lockText}>Premium</Text>
            </Pressable>
          ) : null}
          <Switch
            value={premium ? hideMatchCount : false}
            disabled={!premium}
            onValueChange={onHideToggle}
            trackColor={{ true: colors.pink, false: '#3a335f' }}
          />
        </View>
        <Muted style={styles.caption}>{caption}</Muted>

        {premium ? (
          <Card style={styles.premiumOn}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Premium</Text>
              <Muted style={{ marginTop: 4, fontSize: 13 }}>
                More presses, match chat, the hide toggle, and auto-press are unlocked.
              </Muted>
            </View>
            <Text style={styles.onBadge}>ON</Text>
          </Card>
        ) : (
          <Card style={styles.premiumCard}>
            <Text style={styles.cardTitle}>Smash Button Premium</Text>
            <Muted style={{ marginTop: 6 }}>
              {PREMIUM_PRICE} unlocks more presses, match chat, the hide toggle, and auto-press. The count stays visible until you hide it.
            </Muted>
            <View style={{ height: 12 }} />
            <PrimaryButton title={`See Premium · ${PREMIUM_PRICE}`} onPress={() => navigation.navigate('Premium')} />
          </Card>
        )}

        <Text style={styles.section}>SETTINGS</Text>
        <Card>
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
          Timer length is chosen when a button is created: 1, 10, 30, or 60 minutes. Free accounts can press 2 times a day with each friend.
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
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 120 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  identity: { alignItems: 'center', marginTop: 14 },
  name: { color: colors.text, fontWeight: '800', fontSize: 22, marginTop: 10 },
  matchBox: {
    marginTop: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  matchBoxOn: { borderColor: colors.pink },
  bolt: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(255,77,141,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchLabel: { color: colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 0.6 },
  matchCount: { color: colors.text, fontSize: 24, fontWeight: '800' },
  lockPill: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  lockText: { color: '#d7d0ff', fontWeight: '700', fontSize: 12 },
  caption: { marginTop: 8, fontSize: 12 },
  premiumCard: { marginTop: 14, padding: 16 },
  premiumOn: { marginTop: 14, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardTitle: { color: colors.text, fontWeight: '800', fontSize: 16 },
  onBadge: { color: '#ffb3cd', fontWeight: '800' },
  section: { color: colors.muted, fontSize: 13, fontWeight: '600', letterSpacing: 1, marginTop: 26, marginBottom: 10 },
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
