import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { SmashDome } from '../components/SmashDome';
import { Avatar, Muted, Pill, Screen } from '../components/ui';
import { useAuth } from '../AuthContext';
import { usePremium } from '../PremiumContext';
import { api } from '../api';
import { colors } from '../theme';
import { firstName, splitLabel } from '../utils';
import { behaviorLabel, windowLabel, type Friend, type SmashButton } from '../types';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'FriendDetail'>;

function SwitchLike({ on }: { on: boolean }) {
  return (
    <View style={[switchStyles.track, on && switchStyles.trackOn]}>
      <View style={[switchStyles.thumb, on && switchStyles.thumbOn]} />
    </View>
  );
}

const switchStyles = StyleSheet.create({
  track: {
    width: 46,
    height: 28,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  trackOn: { backgroundColor: colors.pink },
  thumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#cfc8f5' },
  thumbOn: { alignSelf: 'flex-end', backgroundColor: '#fff' },
});

export function FriendDetailScreen({ navigation, route }: Props) {
  const { friendId, name } = route.params;
  const { user } = useAuth();
  const { premium, autoPressFor } = usePremium();
  const [buttons, setButtons] = useState<SmashButton[]>([]);
  const [friend, setFriend] = useState<Friend | null>(null);
  const defaultButton = buttons.find((item) => item.isDefault);
  const extra = buttons.filter((item) => !item.isDefault);
  const autoPref = autoPressFor(friendId);
  const autoOn = Boolean(premium && autoPref?.enabled);
  const friendHidden = Boolean(friend?.hideMatchCount);
  const friendCount =
    friend && typeof friend.matchCount === 'number' ? String(friend.matchCount) : null;

  const load = useCallback(async () => {
    const [buttonResult, friendResult] = await Promise.all([api.buttons(friendId), api.friends()]);
    if (buttonResult.data) {
      setButtons(buttonResult.data);
    }
    const found = friendResult.data?.find((item) => item.id === friendId) ?? null;
    setFriend(found);
  }, [friendId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const openMenu = () => {
    Alert.alert(name, undefined, [
      { text: 'Unfriend', onPress: () => void api.unfriend(friendId).then(() => navigation.goBack()) },
      { text: 'Block', style: 'destructive', onPress: () => void api.block(friendId).then(() => navigation.goBack()) },
      { text: 'Report', onPress: () => navigation.navigate('Report', { userId: friendId, name }) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.top}>
          <Pill label="‹ Friends" onPress={() => navigation.goBack()} />
          <Pressable onPress={openMenu}>
            <Text style={styles.more}>•••</Text>
          </Pressable>
        </View>
        <View style={styles.pair}>
          <View style={{ alignItems: 'center', width: 92 }}>
            <Avatar name={user?.displayName ?? 'You'} size={92} seed={user?.id ?? 1} />
            <Text style={styles.pairName}>You</Text>
          </View>
          <View style={styles.bolt}>
            <Text style={{ color: '#ff7aa8' }}>⚡</Text>
          </View>
          <View style={{ alignItems: 'center', width: 92 }}>
            <Avatar name={name} size={92} seed={friendId} />
            <Text style={styles.pairName}>{firstName(name)}</Text>
          </View>
        </View>
        <View style={styles.matchBox}>
          <View style={styles.boltIcon}>
            <Text style={{ color: friendHidden ? colors.muted : '#ff7aa8', fontSize: 18 }}>
              {friendHidden ? '🔒' : '⚡'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.matchLabel}>{firstName(name).toUpperCase()}'S BUTTON MATCHES</Text>
            <Text style={styles.matchCount}>{friendHidden ? 'Hidden' : friendCount ?? '—'}</Text>
          </View>
        </View>
        <Pressable
          style={[styles.autoCard, autoOn && styles.autoOn]}
          onPress={() => {
            if (!premium) {
              navigation.navigate('Premium');
              return;
            }
            navigation.navigate('AutoPress', { friendId, name });
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.autoTitle}>AUTO PRESS</Text>
            <Muted style={{ fontSize: 12, marginTop: 4 }}>
              {autoOn
                ? `On for ${firstName(name)}. Only you see this. They are not told, the button looks the same, and a match still needs them to press too.`
                : `Disabled until Premium. Only you see this. ${firstName(name)} is not told, and the button looks the same.`}
            </Muted>
          </View>
          {!premium ? (
            <View style={styles.lockPill}>
              <Text style={styles.lockText}>Premium</Text>
            </View>
          ) : null}
          <View pointerEvents="none">
            <SwitchLike on={autoOn} />
          </View>
        </Pressable>
        <View style={styles.sectionRow}>
          <Text style={styles.section}>YOUR BUTTONS</Text>
          <Muted style={{ fontSize: 12 }}>{buttons.length} shared</Muted>
        </View>
        {defaultButton ? (
          <Pressable
            onPress={() =>
              navigation.navigate('Smash', { friendId, name, buttonId: defaultButton.id })
            }
          >
            <LinearGradient colors={['#2d2064', '#1d1740']} style={styles.defaultCard}>
              <View style={styles.tag}>
                <Text style={styles.tagText}>DEFAULT</Text>
              </View>
              <SmashDome size={176} label={defaultButton.label} />
              <Muted>
                {windowLabel(defaultButton.windowSeconds)} · {behaviorLabel(defaultButton.behavior)}
              </Muted>
            </LinearGradient>
          </Pressable>
        ) : null}
        <Text style={[styles.section, { marginTop: 18 }]}>MORE BUTTONS</Text>
        <View style={styles.grid}>
          {extra.map((button) => {
            const parts = splitLabel(button.label);
            return (
              <Pressable
                key={button.id}
                style={styles.tile}
                onPress={() => navigation.navigate('Smash', { friendId, name, buttonId: button.id })}
              >
                <SmashDome size={72} label={parts.emoji || button.label} />
                <Text style={styles.tileName}>{parts.text || parts.emoji || button.label}</Text>
                <Muted style={{ fontSize: 12 }}>{windowLabel(button.windowSeconds)}</Muted>
              </Pressable>
            );
          })}
          {buttons.length < 6 ? (
            <Pressable
              style={[styles.tile, styles.newTile]}
              onPress={() => navigation.navigate('AddButton', { friendId, name })}
            >
              <View style={styles.newCircle}>
                <Text style={styles.plus}>+</Text>
              </View>
              <Text style={styles.newText}>New</Text>
            </Pressable>
          ) : null}
        </View>
        <Muted style={styles.limit}>
          {friendHidden
            ? `${firstName(name)} hid this total. Hidden looks the same whatever the number is, including zero. Presses stay private.`
            : `${firstName(name)} sees the same buttons. Presses stay private. Limit: 2 a day across all buttons with ${firstName(name)}.`}
        </Muted>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 },
  more: { color: colors.muted, fontSize: 22, letterSpacing: 2 },
  pair: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 12, gap: 8 },
  pairName: { color: colors.text, fontWeight: '700', marginTop: 12 },
  bolt: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: '#6d64a8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 18 },
  section: { color: colors.muted, fontSize: 13, fontWeight: '600', letterSpacing: 1 },
  defaultCard: {
    marginTop: 10,
    borderRadius: 22,
    minHeight: 262,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  tag: {
    position: 'absolute',
    right: 14,
    top: 14,
    backgroundColor: 'rgba(255,77,141,0.16)',
    borderRadius: 99,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  tagText: { color: '#ffb3cd', fontSize: 10, fontWeight: '800' },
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
  boltIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(255,77,141,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchLabel: { color: colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 0.6 },
  matchCount: { color: colors.text, fontSize: 24, fontWeight: '800' },
  autoCard: {
    marginTop: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 22,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  autoOn: { borderColor: colors.pink },
  autoTitle: { color: colors.text, fontWeight: '800', fontSize: 13, letterSpacing: 0.6 },
  lockPill: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  lockText: { color: '#d7d0ff', fontWeight: '700', fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  tile: {
    width: '31%',
    minHeight: 150,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    paddingTop: 12,
  },
  tileName: { color: colors.text, fontWeight: '700', marginTop: 8, fontSize: 14 },
  newTile: { borderStyle: 'dashed', borderColor: '#6d64a8', backgroundColor: 'transparent', justifyContent: 'center' },
  newCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.card2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: { color: '#ff7aa8', fontSize: 28 },
  newText: { color: '#ff7aa8', fontWeight: '700', marginTop: 10 },
  limit: { marginTop: 14, fontSize: 12 },
});
