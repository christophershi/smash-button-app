import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Field, Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'PasswordUpdate'>;

export function PasswordUpdateScreen({ navigation, route }: Props) {
  const { applySession } = useAuth();
  const [token, setToken] = useState(route.params.token ?? '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true);
    setError('');
    const result = await api.passwordUpdate(token.trim(), password);
    setBusy(false);
    if (!result.success || !result.data) {
      setError('That reset token is invalid or expired.');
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
        <Text style={styles.title}>Choose a new password</Text>
        <Muted style={{ marginTop: 10 }}>Paste the reset token from your email, then pick a new password.</Muted>
        <Field style={{ marginTop: 24 }} placeholder="Reset token" value={token} onChangeText={setToken} autoCapitalize="none" />
        <Field
          style={{ marginTop: 12 }}
          placeholder="New password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={{ height: 20 }} />
        <PrimaryButton title="Update password" onPress={() => void submit()} loading={busy} />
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
