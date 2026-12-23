import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GhostButton, Muted, Screen } from '../components/ui';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'AgeBlocked'>;

export function AgeBlockedScreen({ navigation }: Props) {
  return (
    <Screen>
      <View style={styles.body}>
        <View style={styles.icon}>
          <Text style={styles.iconText}>!</Text>
        </View>
        <Text style={styles.title}>This app is 18+</Text>
        <Muted style={styles.sub}>
          Smash Button is only for adults. You cannot create an account with this birthday.
        </Muted>
      </View>
      <View style={styles.footer}>
        <GhostButton title="Close" onPress={() => navigation.navigate('Welcome')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingTop: 120, paddingHorizontal: 36, alignItems: 'center' },
  icon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,92,122,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { color: colors.danger, fontSize: 36, fontWeight: '800' },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', marginTop: 24 },
  sub: { textAlign: 'center', marginTop: 12, fontSize: 16 },
  footer: { marginTop: 'auto', paddingHorizontal: 20, paddingBottom: 28 },
});
