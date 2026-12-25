import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { useAuth, deviceId } from '../AuthContext';
import { api } from '../api';
import { colors } from '../theme';
import { ageOnDate, isoDate } from '../utils';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'AgeGate'>;

function defaultBirthDate() {
  const now = new Date();
  return new Date(now.getFullYear() - 22, 6, 14);
}

function toDateOfBirth(date: Date) {
  return isoDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function AgeGateScreen({ navigation }: Props) {
  const { setDraft, markAgeBlocked } = useAuth();
  const now = new Date();
  const [birthDate, setBirthDate] = useState(defaultBirthDate);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onContinue = async () => {
    const dateOfBirth = toDateOfBirth(birthDate);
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
          <DateTimePicker
            value={birthDate}
            mode="date"
            display="spinner"
            themeVariant="dark"
            textColor="#f6f3ff"
            maximumDate={now}
            minimumDate={new Date(now.getFullYear() - 100, 0, 1)}
            onValueChange={(_event, selected) => {
              setBirthDate(selected);
            }}
            style={styles.picker}
          />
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
  dob: {
    marginTop: 28,
    backgroundColor: colors.field,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
    alignItems: 'center',
  },
  picker: { width: '100%', height: 180 },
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
