import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SmashDome } from '../components/SmashDome';
import { Card, Field, Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { usePremium } from '../PremiumContext';
import { api } from '../api';
import { colors } from '../theme';
import { firstName } from '../utils';
import { WINDOW_OPTIONS } from '../types';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'AddButton'>;

const EMOJIS = ['🎬', '🍕', '🎤', '☕', '🎮'];

export function AddButtonScreen({ navigation, route }: Props) {
  const { friendId, name } = route.params;
  const { premium } = usePremium();
  const [label, setLabel] = useState('🍕 Dinner?');
  const [behavior, setBehavior] = useState<'notify_only' | 'notify_chat'>('notify_only');
  const [windowSeconds, setWindowSeconds] = useState(600);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true);
    setError('');
    const result = await api.addButton({
      friendId,
      label: label.trim(),
      windowSeconds,
      behavior: premium && behavior === 'notify_chat' ? 'notify_chat' : 'notify_only',
    });
    setBusy(false);
    if (!result.success) {
      setError(result.error ?? 'Unable to add button');
      return;
    }
    navigation.goBack();
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.top}>
          <Pill label="✕ Cancel" onPress={() => navigation.goBack()} />
          <Muted>With {firstName(name)}</Muted>
        </View>
        <Text style={styles.title}>New button</Text>
        <Card style={styles.preview}>
          <SmashDome size={96} label={label} />
          <View style={{ flex: 1 }}>
            <Text style={styles.labelHead}>LABEL</Text>
            <Field value={label} onChangeText={setLabel} maxLength={20} />
            <Muted style={{ fontSize: 12, marginTop: 6 }}>Emoji only is fine.</Muted>
          </View>
        </Card>
        <View style={styles.emojis}>
          {EMOJIS.map((emoji) => (
            <Pressable key={emoji} style={styles.emoji} onPress={() => setLabel((current) => `${emoji}${current.replace(/^\p{Extended_Pictographic}\s*/u, ' ')}`.trim())}>
              <Text style={{ fontSize: 24 }}>{emoji}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.section}>STAYS OPEN FOR</Text>
        <View style={styles.chips}>
          {WINDOW_OPTIONS.map((option) => (
            <Pressable
              key={option.seconds}
              onPress={() => setWindowSeconds(option.seconds)}
              style={[styles.chip, windowSeconds === option.seconds && styles.chipOn]}
            >
              <Text style={styles.chipText}>{option.label}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.section}>IF YOU BOTH PRESS</Text>
        <Pressable onPress={() => setBehavior('notify_only')}>
          <Card style={behavior === 'notify_only' ? styles.choiceOn : styles.choiceOff}>
            <Text style={styles.choiceTitle}>Notify only</Text>
            {behavior === 'notify_only' ? <Text style={styles.check}>✓</Text> : null}
          </Card>
        </Pressable>
        <Pressable
          onPress={() => {
            if (!premium) {
              navigation.navigate('Premium');
              return;
            }
            setBehavior('notify_chat');
          }}
        >
          <Card style={premium && behavior === 'notify_chat' ? styles.choiceOn : styles.choiceOff}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.choiceTitle, { color: premium ? colors.text : '#cfc8f5' }]}>Notify + chat</Text>
              {!premium ? <Muted style={{ fontSize: 12, marginTop: 4 }}>Locked until Premium is purchased</Muted> : null}
            </View>
            {premium && behavior === 'notify_chat' ? (
              <Text style={styles.check}>✓</Text>
            ) : (
              <Text style={styles.lock}>In-app purchase</Text>
            )}
          </Card>
        </Pressable>
        {!premium ? (
          <Card style={styles.lockCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.choiceTitle}>Notify + chat stays locked</Text>
              <Muted style={{ marginTop: 4, fontSize: 13 }}>
                Premium unlocks this option, more presses, hiding your match count, and auto-press.
              </Muted>
            </View>
            <Pressable style={styles.premiumBtn} onPress={() => navigation.navigate('Premium')}>
              <Text style={styles.premiumBtnText}>Premium</Text>
            </Pressable>
          </Card>
        ) : null}
        <Muted style={{ marginTop: 12, fontSize: 12 }}>
          {firstName(name)} will see this button in your shared list, with no alert. Nothing else is shared.
        </Muted>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton title="Add button" onPress={() => void submit()} loading={busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 120 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', marginTop: 14 },
  preview: { marginTop: 16, padding: 14, flexDirection: 'row', gap: 16, alignItems: 'center' },
  labelHead: { color: colors.muted, fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginBottom: 6 },
  emojis: { flexDirection: 'row', gap: 8, marginTop: 10 },
  emoji: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    paddingVertical: 8,
  },
  section: { color: colors.muted, fontSize: 13, fontWeight: '600', letterSpacing: 1, marginTop: 20, marginBottom: 10 },
  chips: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 11,
    alignItems: 'center',
  },
  chipOn: { backgroundColor: colors.pink, borderColor: 'transparent' },
  chipText: { color: colors.text, fontWeight: '700' },
  choiceOn: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: colors.pink,
    backgroundColor: '#2a1d4d',
  },
  choiceOff: {
    marginTop: 8,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    opacity: 0.62,
    borderStyle: 'dashed',
  },
  choiceTitle: { color: colors.text, fontWeight: '700', fontSize: 15, flex: 1 },
  check: { color: '#fff', backgroundColor: colors.pink, width: 22, height: 22, borderRadius: 11, textAlign: 'center', overflow: 'hidden' },
  lock: { color: '#d7d0ff', fontWeight: '700', fontSize: 12 },
  lockCard: { marginTop: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  premiumBtn: {
    backgroundColor: colors.pink,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  premiumBtnText: { color: '#fff', fontWeight: '800' },
  error: { color: colors.danger, marginTop: 12 },
  footer: { paddingHorizontal: 20, paddingBottom: 28 },
});
