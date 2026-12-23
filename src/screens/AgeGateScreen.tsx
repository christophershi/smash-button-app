import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { useAuth, deviceId } from '../AuthContext';
import { api } from '../api';
import { colors } from '../theme';
import { ageOnDate, daysInMonth, isoDate } from '../utils';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'AgeGate'>;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function Wheel({
  values,
  selected,
  onSelect,
}: {
  values: string[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <View style={styles.col}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 54 }}>
        {values.map((value) => (
          <Pressable key={value} onPress={() => onSelect(value)} style={styles.wheelItem}>
            <Text style={[styles.wheelText, value === selected && styles.wheelHi]}>{value}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View pointerEvents="none" style={styles.wheelMask} />
    </View>
  );
}

export function AgeGateScreen({ navigation }: Props) {
  const { setDraft, markAgeBlocked } = useAuth();
  const now = new Date();
  const [month, setMonth] = useState(6);
  const [day, setDay] = useState(14);
  const [year, setYear] = useState(now.getFullYear() - 22);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const years = useMemo(() => {
    const list: string[] = [];
    for (let y = now.getFullYear(); y >= now.getFullYear() - 100; y -= 1) {
      list.push(String(y));
    }
    return list;
  }, [now]);
  const days = useMemo(
    () => Array.from({ length: daysInMonth(year, month + 1) }, (_, i) => String(i + 1)),
    [year, month],
  );

  const onContinue = async () => {
    const dateOfBirth = isoDate(year, month + 1, Math.min(day, daysInMonth(year, month + 1)));
    if (!confirmed) {
      setError('Confirm that you are 18 or older.');
      return;
    }
    setBusy(true);
    setError('');
    const id = await deviceId();
    if (ageOnDate(dateOfBirth) < 18) {
      await api.ageCheck({ dateOfBirth, confirmed18: confirmed, deviceId: id });
      await markAgeBlocked();
      navigation.replace('AgeBlocked');
      return;
    }
    const result = await api.ageCheck({ dateOfBirth, confirmed18: true, deviceId: id });
    setBusy(false);
    if (result.blocked) {
      await markAgeBlocked();
      navigation.replace('AgeBlocked');
      return;
    }
    if (!result.success) {
      setError(result.error ?? 'Unable to continue');
      return;
    }
    setDraft({ dateOfBirth, confirmed18: true });
    navigation.navigate('SignIn', { mode: 'signup' });
  };

  return (
    <Screen>
      <View style={styles.top}>
        <Pill label="‹ Back" onPress={() => navigation.goBack()} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>When were you born?</Text>
        <Muted style={{ marginTop: 10 }}>
          Smash Button is for adults 18 and over. We use your birthday to check this. It is never shown to anyone.
        </Muted>
        <View style={styles.dob}>
          <Wheel values={MONTHS} selected={MONTHS[month]} onSelect={(value) => setMonth(MONTHS.indexOf(value))} />
          <Wheel values={days} selected={String(day)} onSelect={(value) => setDay(Number(value))} />
          <Wheel values={years} selected={String(year)} onSelect={(value) => setYear(Number(value))} />
        </View>
        <Pressable onPress={() => setConfirmed((value) => !value)} style={styles.confirm}>
          <View style={[styles.check, confirmed && styles.checkOn]}>
            {confirmed ? <Text style={styles.checkMark}>✓</Text> : null}
          </View>
          <Text style={styles.confirmText}>I confirm I am 18 or older.</Text>
        </Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
      <View style={styles.footer}>
        <PrimaryButton title="Continue" onPress={() => void onContinue()} loading={busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingTop: 8 },
  body: { paddingHorizontal: 20, paddingTop: 22, flex: 1 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  dob: { flexDirection: 'row', gap: 8, marginTop: 28, height: 148 },
  col: {
    flex: 1,
    backgroundColor: colors.field,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
  },
  wheelItem: { height: 36, alignItems: 'center', justifyContent: 'center' },
  wheelText: { color: '#6d64a8', fontWeight: '700', fontSize: 15 },
  wheelHi: { color: '#fff', fontSize: 18 },
  wheelMask: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 54,
    height: 40,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,77,141,0.4)',
  },
  confirm: {
    marginTop: 22,
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.pink, borderColor: colors.pink },
  checkMark: { color: '#fff', fontWeight: '800', fontSize: 13 },
  confirmText: { color: '#d7d0ff', fontSize: 13, flex: 1 },
  error: { color: colors.danger, marginTop: 12 },
  footer: { paddingHorizontal: 20, paddingBottom: 28 },
});
