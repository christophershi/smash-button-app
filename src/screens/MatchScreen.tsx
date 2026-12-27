import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Avatar, Card, GhostButton, Muted, PrimaryButton, Screen } from '../components/ui';
import { useAuth } from '../AuthContext';
import { usePremium } from '../PremiumContext';
import { colors } from '../theme';
import { firstName } from '../utils';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Match'>;

export function MatchScreen({ navigation, route }: Props) {
  const { user } = useAuth();
  const { premium } = usePremium();
  const { friendId, friendName, label } = route.params;
  return (
    <Screen style={{ backgroundColor: '#2a1359' }}>
      <View style={styles.body}>
        <View style={styles.pair}>
          <Avatar name={user?.displayName ?? 'You'} size={112} seed={user?.id ?? 1} />
          <View style={{ marginLeft: -26 }}>
            <Avatar name={friendName} size={112} seed={friendId} />
          </View>
        </View>
        <View style={styles.bolt}>
          <Text style={{ color: '#fff', fontSize: 22 }}>⚡</Text>
        </View>
        <Text style={styles.title}>It's a match!</Text>
        <Text style={styles.sub}>
          You and {firstName(friendName)} both pressed.{'\n'}You were both interested.
        </Text>
        <Text style={styles.emoji}>{label || '🔥'}</Text>
      </View>
      <View style={styles.footer}>
        {premium ? (
          <Card style={styles.chat}>
            <Muted>
              You're matched. Chat is part of Premium. A chat thread is not available from the current API yet.
            </Muted>
          </Card>
        ) : (
          <Card style={styles.chat}>
            <Text style={styles.lockTitle}>Chat is locked</Text>
            <Muted style={{ marginTop: 6 }}>
              You're matched. Chat stays locked until Premium is purchased. The match notification is unchanged.
            </Muted>
            <View style={{ height: 14 }} />
            <PrimaryButton title="See Premium" onPress={() => navigation.navigate('Premium')} />
            <View style={{ height: 10 }} />
            <GhostButton title="Not now" onPress={() => navigation.navigate('Main')} />
          </Card>
        )}
        <PrimaryButton title="Done" onPress={() => navigation.navigate('Main')} />
        <Pressable onPress={() => navigation.navigate('Report', { userId: friendId, name: friendName })}>
          <Text style={styles.report}>Block or report</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { alignItems: 'center', paddingTop: 48 },
  pair: { flexDirection: 'row', alignItems: 'center' },
  bolt: {
    marginTop: -18,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.pink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text, fontSize: 40, fontWeight: '800', marginTop: 24 },
  sub: { color: '#d9d1ff', fontSize: 17, textAlign: 'center', marginTop: 12, lineHeight: 24 },
  emoji: { fontSize: 56, marginTop: 18 },
  footer: { marginTop: 'auto', paddingHorizontal: 20, paddingBottom: 28 },
  chat: { padding: 14, marginBottom: 14, backgroundColor: 'rgba(255,255,255,0.06)' },
  lockTitle: { color: colors.text, fontWeight: '800', fontSize: 18, textAlign: 'center' },
  report: { color: colors.muted, textAlign: 'center', marginTop: 14, fontWeight: '600' },
});
