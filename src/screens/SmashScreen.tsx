import React, { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SmashDome } from '../components/SmashDome';
import { Avatar, Muted, Pill, Screen } from '../components/ui';
import { api } from '../api';
import { colors } from '../theme';
import { behaviorLabel, windowLabel, type SmashButton } from '../types';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Smash'>;

export function SmashScreen({ navigation, route }: Props) {
  const { friendId, name, buttonId } = route.params;
  const [button, setButton] = useState<SmashButton | null>(null);
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    const result = await api.buttons(friendId);
    const found = result.data?.find((item) => item.id === buttonId) ?? null;
    setButton(found);
  }, [friendId, buttonId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const smash = async () => {
    const result = await api.smash(friendId, buttonId);
    if (result.data?.matched && result.data.matchId) {
      navigation.replace('Match', {
        matchId: result.data.matchId,
        friendId,
        friendName: name,
        label: button?.label ?? '🔥',
      });
      return;
    }
    if (!result.success) {
      setMessage(result.error === 'Try again later' ? 'Try again later' : result.error ?? '');
      return;
    }
    // One-sided smash stays silent. The dome never changes.
    setMessage('');
  };

  const menu = () => {
    const actions: { text: string; onPress?: () => void; style?: 'destructive' | 'cancel' }[] = [];
    if (button?.canDelete) {
      actions.push({
        text: 'Delete button',
        style: 'destructive',
        onPress: () => void api.deleteButton(friendId, buttonId).then(() => navigation.goBack()),
      });
    }
    actions.push({
      text: 'Hide from my view',
      onPress: () => void api.hideButton(friendId, buttonId).then(() => navigation.goBack()),
    });
    actions.push({ text: 'Report', onPress: () => navigation.navigate('Report', { userId: friendId, name }) });
    actions.push({ text: 'Cancel', style: 'cancel' });
    Alert.alert(button?.label ?? 'Button', undefined, actions);
  };

  return (
    <Screen>
      <View style={styles.top}>
        <Pill label="‹ Back" onPress={() => navigation.goBack()} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Text style={{ fontSize: 18 }}>{button?.label ?? '🔥'}</Text>
          {button?.isDefault ? (
            <View style={styles.tag}>
              <Text style={styles.tagText}>DEFAULT</Text>
            </View>
          ) : null}
        </View>
        <Pressable onPress={menu}>
          <Text style={styles.more}>•••</Text>
        </Pressable>
      </View>
      <View style={styles.hero}>
        <Avatar name={name} size={88} seed={friendId} />
        <Text style={styles.name}>{name}</Text>
        <Muted style={{ textAlign: 'center', marginTop: 6 }}>
          Press if you're interested.{'\n'}They'll only know if they press too.
        </Muted>
      </View>
      <View style={styles.dome}>
        <SmashDome size={280} label={button?.label ?? '🔥'} onPress={() => void smash()} />
      </View>
      <View style={styles.pills}>
        <View style={styles.meta}>
          <Text style={styles.metaText}>{windowLabel(button?.windowSeconds ?? 600)} window</Text>
        </View>
        <View style={styles.meta}>
          <Text style={styles.metaText}>{behaviorLabel(button?.behavior ?? 'notify_only')}</Text>
        </View>
      </View>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <Muted style={styles.footer}>Silent unless it's mutual</Muted>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    paddingHorizontal: 20,
    paddingTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tag: { backgroundColor: 'rgba(255,77,141,0.16)', borderRadius: 99, paddingHorizontal: 7, paddingVertical: 3 },
  tagText: { color: '#ffb3cd', fontSize: 10, fontWeight: '800' },
  more: { color: colors.muted, fontSize: 22 },
  hero: { alignItems: 'center', marginTop: 14 },
  name: { color: colors.text, fontSize: 26, fontWeight: '800', marginTop: 16 },
  dome: { alignItems: 'center', marginTop: 28 },
  pills: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 8 },
  meta: {
    backgroundColor: colors.card,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  metaText: { color: '#d7d0ff', fontWeight: '600', fontSize: 13 },
  message: { color: colors.muted, textAlign: 'center', marginTop: 12 },
  footer: { textAlign: 'center', marginTop: 'auto', marginBottom: 28, fontSize: 12 },
});
