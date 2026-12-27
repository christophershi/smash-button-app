import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { SmashDome } from '../components/SmashDome';
import { Avatar, Card, Muted, PrimaryButton, Screen } from '../components/ui';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import { colors } from '../theme';
import { firstName, formatMatchDate, greetingForHour } from '../utils';
import type { Friend, MatchItem } from '../types';
import type { RootStackParamList } from '../navigation';

export function HomeScreen() {
  const { user } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [matches, setMatches] = useState<MatchItem[]>([]);

  const load = useCallback(async () => {
    const [friendResult, matchResult, notes] = await Promise.all([
      api.friends(),
      api.matches(),
      api.notifications(),
    ]);
    if (friendResult.data) {
      setFriends(friendResult.data);
    }
    if (matchResult.data) {
      setMatches(matchResult.data);
    }
    const matchNote = notes.data?.find((item) => item.type === 'match' && !item.readAt);
    const matchId = Number(matchNote?.payload?.matchId ?? 0);
    if (matchId && matchResult.data) {
      const found = matchResult.data.find((item) => item.id === matchId);
      if (found) {
        navigation.navigate('Match', {
          matchId: found.id,
          friendId: found.friend.id,
          friendName: found.friend.displayName,
          label: found.label,
        });
      }
    }
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const name = firstName(user?.displayName ?? 'there');

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Muted style={{ fontSize: 15 }}>{greetingForHour(new Date().getHours())}</Muted>
            <Text style={styles.hi}>Hi, {name}</Text>
          </View>
          <Pressable onPress={() => navigation.navigate('Main', { screen: 'Settings' } as never)}>
            <Avatar name={user?.displayName ?? 'You'} size={46} seed={user?.id ?? 1} />
          </Pressable>
        </View>

        {friends.length === 0 ? (
          <Card style={styles.empty}>
            <View style={styles.addCircle}>
              <Text style={styles.plus}>+</Text>
            </View>
            <Text style={styles.emptyTitle}>No friends yet</Text>
            <Muted style={{ textAlign: 'center', marginTop: 8 }}>
              Add someone from contacts or share your invite link. You can do this later.
            </Muted>
            <View style={{ height: 20 }} />
            <PrimaryButton title="Add a friend" onPress={() => navigation.navigate('AddFriends')} />
          </Card>
        ) : (
          <LinearGradient colors={['#3a1d6e', '#2a1859', '#4a1f6a']} style={styles.hero}>
            <View style={styles.heroDome}>
              <SmashDome size={132} label="🔥" />
            </View>
            <Text style={styles.heroTitle}>Curious about{'\n'}someone?</Text>
            <Muted style={{ color: '#cfc6ff', width: 170, marginTop: 10 }}>
              Only a mutual press is ever revealed.
            </Muted>
            <View style={{ height: 28 }} />
            <PrimaryButton
              title="Choose a friend"
              onPress={() => navigation.navigate('Main', { screen: 'Friends' } as never)}
            />
          </LinearGradient>
        )}

        {friends.length > 0 ? (
          <>
            <Text style={styles.section}>YOUR FRIENDS</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16 }}>
              {friends.slice(0, 8).map((friend) => (
                <Pressable
                  key={friend.id}
                  style={{ alignItems: 'center', width: 68 }}
                  onPress={() => navigation.navigate('FriendDetail', { friendId: friend.id, name: friend.displayName })}
                >
                  <Avatar name={friend.displayName} size={62} seed={friend.id} />
                  <Text style={styles.friendName}>{firstName(friend.displayName)}</Text>
                </Pressable>
              ))}
              <Pressable style={{ alignItems: 'center', width: 68 }} onPress={() => navigation.navigate('AddFriends')}>
                <View style={styles.addSmall}>
                  <Text style={styles.plus}>+</Text>
                </View>
                <Text style={[styles.friendName, { color: colors.muted }]}>Add</Text>
              </Pressable>
            </ScrollView>
          </>
        ) : null}

        <Text style={styles.section}>MATCHES</Text>
        {matches.length === 0 ? (
          <Card style={{ padding: 22 }}>
            <Muted style={{ textAlign: 'center' }}>Matches appear here only when they are mutual.</Muted>
          </Card>
        ) : (
          <Card>
            {matches.map((item) => (
              <Pressable
                key={item.id}
                style={styles.matchRow}
                onPress={() =>
                  navigation.navigate('Match', {
                    matchId: item.id,
                    friendId: item.friend.id,
                    friendName: item.friend.displayName,
                    label: item.label,
                  })
                }
              >
                <Avatar name={item.friend.displayName} seed={item.friend.id} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.matchName}>{item.friend.displayName}</Text>
                  <Muted>Matched {formatMatchDate(item.createdAt)}</Muted>
                </View>
                <Text style={styles.mutual}>Mutual</Text>
              </Pressable>
            ))}
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 120, paddingTop: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hi: { color: colors.text, fontSize: 30, fontWeight: '800' },
  hero: { marginTop: 24, borderRadius: 22, padding: 22, overflow: 'hidden', minHeight: 230 },
  heroDome: { position: 'absolute', right: 8, top: 12 },
  heroTitle: { color: colors.text, fontSize: 22, fontWeight: '800', lineHeight: 26 },
  section: { color: colors.muted, fontSize: 13, fontWeight: '600', letterSpacing: 1, marginTop: 26, marginBottom: 12 },
  friendName: { color: colors.text, fontSize: 13, marginTop: 8, fontWeight: '600' },
  addSmall: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#6d64a8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: { color: colors.muted, fontSize: 28, marginTop: -2 },
  empty: { marginTop: 22, padding: 28, alignItems: 'center' },
  addCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#6d64a8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 16 },
  matchRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  matchName: { color: colors.text, fontWeight: '600', fontSize: 16 },
  mutual: { color: colors.pink, fontWeight: '700', fontSize: 13 },
});
