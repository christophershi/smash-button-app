import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Contact, ContactField, requestPermissionsAsync } from 'expo-contacts';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Card, Field, Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import { PHONE_HASH_PEPPER } from '../config';
import { colors } from '../theme';
import { hashPhone } from '../utils';
import type { RootStackParamList } from '../navigation';
import type { ContactMatch } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'FriendsSetup'>;

export function FriendsSetupScreen({ navigation }: Props) {
  const { finishOnboarding, pendingInvite, consumeInvite, inviteError } = useAuth();
  const [phone, setPhone] = useState('');
  const [matches, setMatches] = useState<ContactMatch[]>([]);
  const [busy, setBusy] = useState(false);

  const finish = async () => {
    if (pendingInvite) {
      await consumeInvite();
    }
    await finishOnboarding();
    navigation.replace('Main');
  };

  const savePhone = async () => {
    if (!phone.trim()) {
      return;
    }
    await api.updatePhone(phone.trim());
  };

  const allowContacts = async () => {
    setBusy(true);
    await savePhone();
    if (!PHONE_HASH_PEPPER) {
      setBusy(false);
      Alert.alert(
        'Contact matching needs a pepper',
        'Set EXPO_PUBLIC_PHONE_HASH_PEPPER to the same value as the API PHONE_HASH_PEPPER.',
      );
      return;
    }
    const permission = await requestPermissionsAsync();
    if (!permission.granted) {
      setBusy(false);
      Alert.alert('Contacts permission', 'You can add friends later from an invite link.');
      return;
    }
    const details = await Contact.getAllDetails([ContactField.PHONES]);
    const hashes: string[] = [];
    for (const item of details) {
      for (const entry of item.phones ?? []) {
        const hashed = await hashPhone(entry.number ?? '');
        if (hashed) {
          hashes.push(hashed);
        }
      }
    }
    const result = await api.matchContacts(hashes);
    setBusy(false);
    if (result.success && result.data) {
      setMatches(result.data);
    }
  };

  const copyInvite = async () => {
    const result = await api.createInvite();
    if (!result.success || !result.data) {
      Alert.alert('Invite', result.error ?? 'Unable to create invite');
      return;
    }
    await Clipboard.setStringAsync(result.data.url);
    Alert.alert('Invite copied', result.data.url);
  };

  const addMatch = async (userId: number) => {
    await api.requestFriend(userId);
    setMatches((current) =>
      current.map((item) => (item.id === userId ? { ...item, requestPending: true } : item)),
    );
  };

  return (
    <Screen>
      <View style={styles.top}>
        <Pill label="‹ Back" onPress={() => navigation.goBack()} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>Find friends you know</Text>
        <Muted style={{ marginTop: 10 }}>
          Friends can only be added from your contacts or an invite link. Strangers cannot find you.
        </Muted>
        {inviteError ? (
          <Card style={styles.errorCard}>
            <Text style={styles.errorTitle}>Invite link didn’t work</Text>
            <Muted style={{ marginTop: 6, color: '#e0b4c0' }}>
              That link expired or was already used. Ask your friend to send a new one, or add them from contacts.
            </Muted>
          </Card>
        ) : null}
        <Field
          style={{ marginTop: 16 }}
          placeholder="Your phone number (optional)"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
        <Card style={{ marginTop: 16, padding: 18 }}>
          <Text style={styles.cardTitle}>Phone contacts</Text>
          <Muted>See who you already know on Smash Button.</Muted>
          <View style={{ height: 16 }} />
          <PrimaryButton title="Allow contacts" onPress={() => void allowContacts()} loading={busy} />
        </Card>
        {matches.map((item) => (
          <Pressable key={item.id} style={styles.match} onPress={() => void addMatch(item.id)}>
            <Text style={styles.matchName}>{item.displayName}</Text>
            <Text style={styles.matchAction}>
              {item.alreadyFriend ? 'Friends' : item.requestPending ? 'Requested' : 'Add'}
            </Text>
          </Pressable>
        ))}
        <Card style={{ marginTop: 12, padding: 18 }}>
          <Text style={styles.cardTitle}>Invite a friend</Text>
          <Muted>Share a link. Only people with the link can add you.</Muted>
          <Pressable style={styles.copy} onPress={() => void copyInvite()}>
            <Text style={styles.copyText}>Copy invite link</Text>
          </Pressable>
        </Card>
      </View>
      <View style={styles.footer}>
        <PrimaryButton title="Continue" onPress={() => void finish()} />
        <Pressable onPress={() => void finish()} style={{ marginTop: 10, alignItems: 'center' }}>
          <Text style={styles.skip}>Skip for now</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingTop: 8 },
  body: { paddingHorizontal: 20, paddingTop: 22, flex: 1 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  cardTitle: { color: colors.text, fontWeight: '700', fontSize: 16, marginBottom: 4 },
  copy: {
    marginTop: 16,
    height: 50,
    borderRadius: 16,
    backgroundColor: colors.card2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyText: { color: colors.text, fontWeight: '700' },
  footer: { paddingHorizontal: 20, paddingBottom: 28 },
  skip: { color: colors.muted, fontWeight: '600', fontSize: 15 },
  match: {
    marginTop: 8,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.card,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  matchName: { color: colors.text, fontWeight: '700' },
  matchAction: { color: colors.pink, fontWeight: '700' },
  errorCard: { marginTop: 16, padding: 18, borderColor: '#ff5c7a', backgroundColor: 'rgba(255,92,122,0.1)' },
  errorTitle: { color: '#ff8aa0', fontWeight: '700', fontSize: 16 },
});
