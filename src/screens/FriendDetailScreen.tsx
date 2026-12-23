import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { SmashDome } from '../components/SmashDome';
import { Avatar, Card, Muted, Pill, Screen } from '../components/ui';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import { colors } from '../theme';
import { firstName, splitLabel } from '../utils';
import { behaviorLabel, windowLabel, type SmashButton } from '../types';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'FriendDetail'>;

export function FriendDetailScreen({ navigation, route }: Props) {
  const { friendId, name } = route.params;
  const { user } = useAuth();
  const [buttons, setButtons] = useState<SmashButton[]>([]);
  const defaultButton = buttons.find((item) => item.isDefault);
  const extra = buttons.filter((item) => !item.isDefault);

  const load = useCallback(async () => {
    const result = await api.buttons(friendId);
    if (result.data) {
      setButtons(result.data);
    }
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
              <Text style={styles.defaultLabel}>{defaultButton.label}</Text>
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
          {firstName(name)} sees the same buttons. Presses stay private. Limit: 2 a day across all buttons with {firstName(name)}.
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
  defaultLabel: { color: colors.text, fontWeight: '800', fontSize: 18, marginTop: 6 },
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
