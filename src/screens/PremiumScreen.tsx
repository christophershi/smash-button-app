import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Linking } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SmashDome } from '../components/SmashDome';
import { Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { PRIVACY_URL, TERMS_URL } from '../config';
import { PREMIUM_FEATURES, PREMIUM_PRICE, PREMIUM_PRODUCT_ID } from '../premium';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Premium'>;

export function PremiumScreen({ navigation }: Props) {
  const [busy, setBusy] = useState(false);

  const purchase = () => {
    setBusy(true);
    Alert.alert(
      'Premium purchase is not connected',
      `The store product id is still a placeholder (${PREMIUM_PRODUCT_ID}). No charge was made.`,
    );
    setBusy(false);
  };

  const restore = () => {
    Alert.alert(
      'Restore is not connected',
      `Restore needs a real StoreKit product id. The current id is a placeholder (${PREMIUM_PRODUCT_ID}).`,
    );
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.top}>
          <Pill label="✕ Close" onPress={() => navigation.goBack()} />
          <Muted>In-app purchase</Muted>
        </View>
        <View style={styles.hero}>
          <SmashDome size={92} label="🔥" />
          <Text style={styles.title}>Premium</Text>
          <Muted style={styles.sub}>
            One purchase unlocks all four.{'\n'}
            Free play stays at 2 presses a day with each friend.
          </Muted>
        </View>
        <View style={styles.card}>
          {PREMIUM_FEATURES.map((feature) => (
            <View key={feature.title} style={styles.feat}>
              <View style={styles.icon}>
                <Text style={styles.iconText}>⚡</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.featTitle}>{feature.title}</Text>
                <Muted style={styles.featDetail}>{feature.detail}</Muted>
              </View>
            </View>
          ))}
        </View>
        <View style={{ height: 18 }} />
        <PrimaryButton title={`Unlock Premium · ${PREMIUM_PRICE}`} onPress={purchase} loading={busy} />
        <Pressable onPress={restore} style={{ marginTop: 16 }}>
          <Text style={styles.restore}>Restore purchases</Text>
        </Pressable>
        <Muted style={styles.legal}>
          Payment is charged to your store account.{'\n'}
          <Text style={styles.link} onPress={() => void Linking.openURL(TERMS_URL)}>
            Terms
          </Text>
          {' and '}
          <Text style={styles.link} onPress={() => void Linking.openURL(PRIVACY_URL)}>
            Privacy Policy
          </Text>{' '}
          apply.
        </Muted>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 36 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 },
  hero: { alignItems: 'center', marginTop: 18 },
  title: { color: colors.text, fontSize: 32, fontWeight: '800', marginTop: 12 },
  sub: { textAlign: 'center', marginTop: 8 },
  card: {
    marginTop: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 22,
    padding: 16,
  },
  feat: { flexDirection: 'row', gap: 12, marginTop: 12 },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,77,141,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { color: '#ff7aa8', fontSize: 16 },
  featTitle: { color: colors.text, fontWeight: '700', fontSize: 15 },
  featDetail: { fontSize: 13, marginTop: 2 },
  restore: { color: '#d7d0ff', textAlign: 'center', fontWeight: '700' },
  legal: { textAlign: 'center', marginTop: 12, fontSize: 12 },
  link: { color: '#ff7aa8', fontWeight: '700' },
});
