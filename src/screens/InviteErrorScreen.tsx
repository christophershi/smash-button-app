import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Card, GhostButton, Muted, PrimaryButton, Screen } from '../components/ui';
import { useAuth } from '../AuthContext';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'InviteError'>;

export function InviteErrorScreen({ navigation }: Props) {
  const { finishOnboarding, setInviteError } = useAuth();

  const skip = async () => {
    setInviteError(null);
    await finishOnboarding();
    navigation.replace('Main');
  };

  return (
    <Screen>
      <View style={styles.body}>
        <Text style={styles.title}>Find friends you know</Text>
        <Muted style={{ marginTop: 10 }}>Friends can only be added from your contacts or an invite link.</Muted>
        <Card style={styles.errorCard}>
          <Text style={styles.errorTitle}>Invite link didn’t work</Text>
          <Muted style={{ marginTop: 6, color: '#e0b4c0' }}>
            That link expired or was already used. Ask your friend to send a new one, or add them from contacts.
          </Muted>
        </Card>
        <View style={{ height: 14 }} />
        <GhostButton title="Try contacts instead" onPress={() => navigation.navigate('FriendsSetup')} />
      </View>
      <View style={styles.footer}>
        <PrimaryButton title="Continue" onPress={() => void skip()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 28, flex: 1 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  errorCard: { marginTop: 22, padding: 18, borderColor: '#ff5c7a', backgroundColor: 'rgba(255,92,122,0.1)' },
  errorTitle: { color: '#ff8aa0', fontWeight: '700', fontSize: 16 },
  footer: { paddingHorizontal: 20, paddingBottom: 28 },
});
