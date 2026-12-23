import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Field, Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { useAuth, deviceId } from '../AuthContext';
import { api } from '../api';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'EmailAuth'>;

export function EmailAuthScreen({ navigation, route }: Props) {
  const { mode } = route.params;
  const { draft, applySession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true);
    setError('');
    if (mode === 'signup') {
      if (!draft) {
        navigation.replace('AgeGate');
        return;
      }
      const id = await deviceId();
      const result = await api.signup({
        signupType: 'email',
        email: email.trim(),
        password,
        dateOfBirth: draft.dateOfBirth,
        confirmed18: true,
        deviceId: id,
      });
      setBusy(false);
      if (result.blocked) {
        navigation.replace('AgeBlocked');
        return;
      }
      if (!result.success || !result.data) {
        setError(result.error ?? 'Unable to create account');
        return;
      }
      await applySession(result.data);
      navigation.replace('ProfileSetup');
      return;
    }
    const result = await api.login({ socialType: 'email', email: email.trim(), password });
    setBusy(false);
    if (!result.success || !result.data) {
      setError('Email or password is incorrect.');
      return;
    }
    await applySession(result.data);
    navigation.replace('Main');
  };

  return (
    <Screen>
      <View style={styles.top}>
        <Pill label="‹ Back" onPress={() => navigation.goBack()} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{mode === 'signup' ? 'Sign up with email' : 'Sign in with email'}</Text>
        <Muted style={{ marginTop: 10 }}>Use an email and a password of at least 8 characters.</Muted>
        <Field
          style={{ marginTop: 24 }}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
        />
        <Field
          style={{ marginTop: 12 }}
          secureTextEntry
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={{ height: 20 }} />
        <PrimaryButton title={mode === 'signup' ? 'Create account' : 'Sign in'} onPress={() => void submit()} loading={busy} />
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
