import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SmashDome } from '../components/SmashDome';
import { GhostButton, Muted, PrimaryButton, Screen } from '../components/ui';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <Screen>
      <View style={styles.hero}>
        <SmashDome size={210} label="🔥" />
        <Text style={styles.title}>Smash Button</Text>
        <Muted style={styles.sub}>
          See if a friend is interested too.{'\n'}Nothing is revealed unless you both press.
        </Muted>
      </View>
      <View style={styles.footer}>
        <PrimaryButton title="Get started" onPress={() => navigation.navigate('AgeGate')} />
        <View style={{ height: 10 }} />
        <GhostButton title="I already have an account" onPress={() => navigation.navigate('SignIn', { mode: 'login' })} />
        <Muted style={styles.legal}>18+ only · Mutual interest, nothing else</Muted>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: 36, paddingHorizontal: 28 },
  title: { color: colors.text, fontSize: 34, fontWeight: '800', marginTop: 8 },
  sub: { textAlign: 'center', marginTop: 12, fontSize: 16 },
  footer: { marginTop: 'auto', paddingHorizontal: 20, paddingBottom: 28 },
  legal: { textAlign: 'center', marginTop: 14, fontSize: 12 },
});
