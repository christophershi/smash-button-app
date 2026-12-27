import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Contact, ContactField, requestPermissionsAsync } from 'expo-contacts';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Card, Field, Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { api } from '../api';
import { PHONE_HASH_PEPPER } from '../config';
import { colors } from '../theme';
import { hashPhone } from '../utils';
import type { ContactMatch } from '../types';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'AddFriends'>;

export function AddFriendsScreen({ navigation }: Props) {
  const [matches, setMatches] = useState<ContactMatch[]>([]);
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const allowContacts = async () => {
    setBusy(true);
    if (!PHONE_HASH_PEPPER) {
      setBusy(false);
      Alert.alert('Contact matching needs a pepper', 'Set EXPO_PUBLIC_PHONE_HASH_PEPPER to match the API.');
      return;
    }
    const permission = await requestPermissionsAsync();
    if (!permission.granted) {
      setBusy(false);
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
    setMatches(result.data ?? []);
  };

  const copyInvite = async () => {
    const result = await api.createInvite();
    if (result.data) {
      await Clipboard.setStringAsync(result.data.url);
      Alert.alert('Invite copied', result.data.url);
    }
  };

  const redeem = async () => {
    setError('');
    const result = await api.redeemInvite(token.trim());
    if (!result.success) {
      setError('That link expired or was already used. Ask your friend to send a new one, or add them from contacts.');
      return;
    }
    navigation.goBack();
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Pill label="‹ Back" onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Add friends</Text>
        <Muted style={{ marginTop: 10 }}>Friends can only be added from contacts or an invite link.</Muted>
        {error ? (
          <Card style={styles.errorCard}>
            <Text style={styles.errorTitle}>Invite link didn’t work</Text>
            <Muted style={{ marginTop: 6, color: '#e0b4c0' }}>{error}</Muted>
          </Card>
        ) : null}
        <Card style={{ marginTop: 18, padding: 18 }}>
          <Text style={styles.cardTitle}>Phone contacts</Text>
          <View style={{ height: 12 }} />
          <PrimaryButton title="Allow contacts" onPress={() => void allowContacts()} loading={busy} />
        </Card>
        {matches.map((item) => (
          <Pressable
            key={item.id}
            style={styles.match}
            onPress={() => void api.requestFriend(item.id).then(() => setMatches((current) => current.map((row) => (row.id === item.id ? { ...row, requestPending: true } : row))))}
          >
            <Text style={styles.matchName}>{item.displayName}</Text>
            <Text style={styles.matchAction}>{item.alreadyFriend ? 'Friends' : item.requestPending ? 'Requested' : 'Add'}</Text>
          </Pressable>
        ))}
        <Card style={{ marginTop: 12, padding: 18 }}>
          <Text style={styles.cardTitle}>Invite a friend</Text>
          <View style={{ height: 12 }} />
          <PrimaryButton title="Copy invite link" onPress={() => void copyInvite()} />
          <Field
            style={{ marginTop: 12 }}
            placeholder="Paste invite token"
            autoCapitalize="none"
            value={token}
            onChangeText={setToken}
          />
          <View style={{ height: 12 }} />
          <PrimaryButton title="Redeem invite" onPress={() => void redeem()} />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 8 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 18 },
  cardTitle: { color: colors.text, fontWeight: '700', fontSize: 16 },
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
