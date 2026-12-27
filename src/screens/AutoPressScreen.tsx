import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SmashDome } from '../components/SmashDome';
import { Avatar, Card, Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { usePremium } from '../PremiumContext';
import { api } from '../api';
import { colors } from '../theme';
import { firstName, splitLabel } from '../utils';
import { windowLabel, type SmashButton } from '../types';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'AutoPress'>;

export function AutoPressScreen({ navigation, route }: Props) {
  const { friendId, name } = route.params;
  const { premium, autoPressFor, setAutoPress } = usePremium();
  const saved = autoPressFor(friendId);
  const [buttons, setButtons] = useState<SmashButton[]>([]);
  const [buttonId, setButtonId] = useState(saved?.buttonId ?? 0);
  const [enabled, setEnabled] = useState(Boolean(saved?.enabled));
  const selected = buttons.find((item) => item.id === buttonId) ?? buttons[0];

  const load = useCallback(async () => {
    const result = await api.buttons(friendId);
    const list = result.data ?? [];
    setButtons(list);
    setButtonId((current) => current || list.find((item) => item.isDefault)?.id || list[0]?.id || 0);
  }, [friendId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const save = async () => {
    if (!premium) {
      navigation.navigate('Premium');
      return;
    }
    if (!selected) {
      return;
    }
    await setAutoPress({ friendId, buttonId: selected.id, enabled });
    navigation.goBack();
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.top}>
          <Pill label={`‹ ${firstName(name)}`} onPress={() => navigation.goBack()} />
          <View style={styles.premiumTag}>
            <Text style={styles.premiumTagText}>PREMIUM</Text>
          </View>
        </View>
        <Text style={styles.title}>Auto-press</Text>
        <Muted style={{ marginTop: 8 }}>
          Choose a friend and a button. Auto-press sends your press. Only you see this screen.
        </Muted>
        <Text style={styles.section}>FRIEND</Text>
        <Card style={styles.friend}>
          <Avatar name={name} seed={friendId} />
          <View style={{ flex: 1 }}>
            <Text style={styles.friendName}>{name}</Text>
            <Muted style={{ fontSize: 12 }}>{buttons.length} shared buttons</Muted>
          </View>
          <Text style={styles.check}>✓</Text>
        </Card>
        <Text style={styles.section}>BUTTON</Text>
        <View style={styles.grid}>
          {buttons.map((button) => {
            const parts = splitLabel(button.label);
            const on = selected?.id === button.id;
            return (
              <Pressable
                key={button.id}
                style={[styles.tile, on && styles.tileOn]}
                onPress={() => setButtonId(button.id)}
              >
                <SmashDome size={64} label={parts.emoji || button.label} />
                <Text style={styles.tileName}>{button.isDefault ? 'Default' : parts.text || button.label}</Text>
                <Muted style={{ fontSize: 11 }}>{windowLabel(button.windowSeconds)}</Muted>
              </Pressable>
            );
          })}
        </View>
        <Card style={enabled && premium ? { ...styles.toggleCard, ...styles.toggleOn } : styles.toggleCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleTitle}>Auto-press</Text>
            <Muted style={{ fontSize: 12 }}>
              {enabled ? `On for ${firstName(name)}'s button.` : `Off for ${firstName(name)}.`}
            </Muted>
          </View>
          <Switch
            value={enabled && premium}
            disabled={!premium}
            onValueChange={setEnabled}
            trackColor={{ true: colors.pink, false: '#3a335f' }}
          />
        </Card>
        <Card style={{ padding: 16, marginTop: 12 }}>
          <Text style={styles.toggleTitle}>{firstName(name)} is not told</Text>
          <Muted style={{ marginTop: 6, fontSize: 13 }}>
            Their button looks the same. There is no badge, alert, or change on their screen. A match still happens only if {firstName(name)} also presses before the window closes. If they do not, nothing is revealed.
          </Muted>
        </Card>
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton title={premium ? 'Save' : 'See Premium'} onPress={() => void save()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 120 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 },
  premiumTag: {
    backgroundColor: 'rgba(255,77,141,0.16)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  premiumTagText: { color: '#ffb3cd', fontSize: 11, fontWeight: '800' },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 16 },
  section: { color: colors.muted, fontSize: 13, fontWeight: '600', letterSpacing: 1, marginTop: 22, marginBottom: 10 },
  friend: { padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderColor: colors.pink },
  friendName: { color: colors.text, fontWeight: '700', fontSize: 16 },
  check: { color: '#fff', backgroundColor: colors.pink, width: 22, height: 22, borderRadius: 11, textAlign: 'center', overflow: 'hidden' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '31%',
    minHeight: 128,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    paddingTop: 10,
  },
  tileOn: { borderColor: colors.pink },
  tileName: { color: colors.text, fontWeight: '700', marginTop: 6, fontSize: 13 },
  toggleCard: { marginTop: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggleOn: { borderColor: colors.pink },
  toggleTitle: { color: colors.text, fontWeight: '700', fontSize: 16 },
  footer: { paddingHorizontal: 20, paddingBottom: 28 },
});
