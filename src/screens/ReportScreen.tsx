import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Field, GhostButton, Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { api } from '../api';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Report'>;

export function ReportScreen({ navigation, route }: Props) {
  const { userId, name } = route.params;
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setBusy(true);
    const result = await api.report(userId, reason.trim(), details.trim());
    setBusy(false);
    if (!result.success) {
      setError(result.error ?? 'Unable to send report');
      return;
    }
    navigation.goBack();
  };

  const block = async () => {
    await api.block(userId);
    navigation.navigate('Main');
  };

  return (
    <Screen>
      <View style={styles.body}>
        <Pill label="‹ Back" onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Block or report</Text>
        <Muted style={{ marginTop: 10 }}>{name}</Muted>
        <Field style={{ marginTop: 20 }} placeholder="Reason" value={reason} onChangeText={setReason} />
        <Field
          style={{ marginTop: 12, height: 100 }}
          placeholder="Details (optional)"
          value={details}
          onChangeText={setDetails}
          multiline
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={{ height: 20 }} />
        <PrimaryButton title="Send report" onPress={() => void submit()} loading={busy} />
        <View style={{ height: 12 }} />
        <GhostButton title="Block" onPress={() => void block()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 8 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800', marginTop: 18 },
  error: { color: colors.danger, marginTop: 12 },
});
