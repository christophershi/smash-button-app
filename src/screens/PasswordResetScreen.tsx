import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Field, Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { api } from '../api';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'PasswordReset'>;

export function PasswordResetScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true);
    setError('');
    const result = await api.passwordReset(email.trim());
    setBusy(false);
    if (!result.success) {
      setError(result.error ?? 'Unable to send reset email');
      return;
    }
    setDone(true);
  };

  return (
    <Screen>
      <View style={styles.top}>
        <Pill label="‹ Back" onPress={() => navigation.goBack()} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>Reset password</Text>
        <Muted style={{ marginTop: 10 }}>
          Enter the email on your account. If it matches, we send a reset token.
        </Muted>
        <Field
          style={{ marginTop: 24 }}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {done ? (
          <Muted style={{ marginTop: 12 }}>
            If that email is on an account, a reset token was sent. Enter it on the next screen.
          </Muted>
        ) : null}
        <View style={{ height: 20 }} />
        <PrimaryButton title="Send reset email" onPress={() => void submit()} loading={busy} />
        <View style={{ height: 12 }} />
        <PrimaryButton title="I have a reset token" onPress={() => navigation.navigate('PasswordUpdate', {})} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingTop: 8 },
  body: { paddingHorizontal: 20, paddingTop: 28 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  error: { color: colors.danger, marginTop: 12 },
});
