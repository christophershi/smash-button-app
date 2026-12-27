import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Avatar, Card, Muted, Screen } from '../components/ui';
import { api } from '../api';
import { colors } from '../theme';
import type { Friend, FriendRequest } from '../types';
import type { RootStackParamList } from '../navigation';

export function FriendsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [incoming, setIncoming] = useState<FriendRequest[]>([]);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    const [list, requests] = await Promise.all([api.friends(), api.friendRequests()]);
    if (list.data) {
      setFriends(list.data);
    }
    if (requests.data) {
      setIncoming(requests.data.incoming);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const filtered = useMemo(
    () => friends.filter((friend) => friend.displayName.toLowerCase().includes(query.toLowerCase())),
    [friends, query],
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Friends</Text>
          <Pressable style={styles.add} onPress={() => navigation.navigate('AddFriends')}>
            <Text style={styles.addText}>+ Add</Text>
          </Pressable>
        </View>
        <View style={styles.seg}>
          <View style={[styles.segItem, styles.segOn]}>
            <Text style={styles.segOnText}>Friends</Text>
          </View>
          <View style={styles.segItem}>
            <Text style={styles.segOff}>Groups  SOON</Text>
          </View>
        </View>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search friends"
          placeholderTextColor={colors.muted}
          style={styles.search}
        />
        {incoming.length > 0 ? (
          <Card style={{ marginTop: 14 }}>
            {incoming.map((item) => (
              <View key={item.requestId} style={styles.row}>
                <Avatar name={item.displayName} seed={item.id} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.displayName}</Text>
                  <Muted>Wants to be friends</Muted>
                </View>
                <Pressable onPress={() => void api.acceptFriend(item.id).then(load)}>
                  <Text style={styles.link}>Accept</Text>
                </Pressable>
                <Pressable onPress={() => void api.denyFriend(item.id).then(load)}>
                  <Text style={styles.deny}>Deny</Text>
                </Pressable>
              </View>
            ))}
          </Card>
        ) : null}
        <Card style={{ marginTop: 18 }}>
          {filtered.length === 0 ? (
            <View style={{ padding: 22 }}>
              <Muted style={{ textAlign: 'center' }}>No friends yet. Add someone from contacts or an invite link.</Muted>
            </View>
          ) : (
            filtered.map((friend) => (
              <Pressable
                key={friend.id}
                style={styles.row}
                onPress={() => navigation.navigate('FriendDetail', { friendId: friend.id, name: friend.displayName })}
              >
                <Avatar name={friend.displayName} size={50} seed={friend.id} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{friend.displayName}</Text>
                  <Muted>
                    {friend.buttonCount} {friend.buttonCount === 1 ? 'button' : 'buttons'}
                  </Muted>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))
          )}
        </Card>
        <View style={styles.actions}>
          <Pressable style={styles.action} onPress={() => navigation.navigate('AddFriends')}>
            <Text style={styles.actionText}>From contacts</Text>
          </Pressable>
          <Pressable style={styles.action} onPress={() => navigation.navigate('AddFriends')}>
            <Text style={styles.actionText}>Invite link</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 120, paddingTop: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  add: {
    backgroundColor: colors.card,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  addText: { color: '#d7d0ff', fontWeight: '600' },
  seg: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 4,
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 10 },
  segOn: { backgroundColor: colors.card2 },
  segOnText: { color: '#fff', fontWeight: '700' },
  segOff: { color: colors.muted, fontWeight: '700' },
  search: {
    marginTop: 14,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    color: colors.text,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 },
  name: { color: colors.text, fontWeight: '600', fontSize: 16 },
  chevron: { color: colors.muted, fontSize: 24 },
  link: { color: colors.pink, fontWeight: '700', marginRight: 10 },
  deny: { color: colors.muted, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  action: {
    flex: 1,
    height: 46,
    borderRadius: 16,
    backgroundColor: colors.card2,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { color: colors.text, fontWeight: '700' },
});
