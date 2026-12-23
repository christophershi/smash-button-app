import React, { useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { useAuth, deviceId } from '../AuthContext';
import { api } from '../api';
import {
  APPLE_SIGN_IN_CONFIGURED,
  GOOGLE_IOS_CLIENT_ID,
  GOOGLE_CLIENT_ID,
  GOOGLE_SIGN_IN_CONFIGURED,
  PRIVACY_URL,
  TERMS_URL,
} from '../config';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation';
import type { UserProfile } from '../types';

WebBrowser.maybeCompleteAuthSession();

type Props = NativeStackScreenProps<RootStackParamList, 'SignIn'>;

export function SignInScreen({ navigation, route }: Props) {
  const { mode } = route.params;
  const { draft, applySession } = useAuth();
  const [busy, setBusy] = useState(false);
  const [, googleResponse, promptGoogle] = Google.useIdTokenAuthRequest({
    clientId: GOOGLE_CLIENT_ID || undefined,
    iosClientId: GOOGLE_IOS_CLIENT_ID || undefined,
  });

  const afterAuth = async (profile: UserProfile, isSignup: boolean) => {
    await applySession(profile);
    if (isSignup) {
      navigation.replace('ProfileSetup');
    } else {
      navigation.replace('Main');
    }
  };

  const social = async (signupType: 'apple' | 'google', identityToken: string, extra: Record<string, unknown> = {}) => {
    if (mode === 'signup') {
      if (!draft) {
        navigation.replace('AgeGate');
        return;
      }
      const id = await deviceId();
      const result = await api.signup({
        signupType,
        identityToken,
        dateOfBirth: draft.dateOfBirth,
        confirmed18: true,
        deviceId: id,
        ...extra,
      });
      if (result.blocked) {
        navigation.replace('AgeBlocked');
        return;
      }
      if (!result.success || !result.data) {
        Alert.alert('Unable to continue', result.error ?? 'Social sign-in is not configured yet.');
        return;
      }
      await afterAuth(result.data, result.data.action !== 'login');
      return;
    }
    const result = await api.login({ socialType: signupType, identityToken });
    if (!result.success || !result.data) {
      Alert.alert('Unable to sign in', result.error ?? 'Social sign-in is not configured yet.');
      return;
    }
    await afterAuth(result.data, false);
  };

  const onApple = async () => {
    if (!APPLE_SIGN_IN_CONFIGURED) {
      Alert.alert(
        'Apple sign-in is not configured',
        'Set EXPO_PUBLIC_APPLE_CLIENT_ID when the Apple client ID is available. Email sign-in works now.',
      );
      return;
    }
    try {
      setBusy(true);
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (!credential.identityToken) {
        Alert.alert('Apple sign-in failed', 'No identity token was returned.');
        return;
      }
      const displayName = [credential.fullName?.givenName, credential.fullName?.familyName]
        .filter(Boolean)
        .join(' ');
      await social('apple', credential.identityToken, {
        email: credential.email ?? undefined,
        displayName: displayName || undefined,
      });
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Apple sign-in failed', 'Try email sign-in for now.');
      }
    } finally {
      setBusy(false);
    }
  };

  const onGoogle = async () => {
    if (!GOOGLE_SIGN_IN_CONFIGURED) {
      Alert.alert(
        'Google sign-in is not configured',
        'Set EXPO_PUBLIC_GOOGLE_CLIENT_ID when the Google client ID is available. Email sign-in works now.',
      );
      return;
    }
    setBusy(true);
    const result = await promptGoogle();
    setBusy(false);
    const idToken =
      result.type === 'success'
        ? result.params.id_token ?? result.authentication?.idToken
        : googleResponse?.type === 'success'
          ? googleResponse.params.id_token
          : undefined;
    if (!idToken) {
      if (result.type !== 'dismiss' && result.type !== 'cancel') {
        Alert.alert('Google sign-in failed', 'Try email sign-in for now.');
      }
      return;
    }
    await social('google', idToken);
  };

  return (
    <Screen>
      <View style={styles.top}>
        <Pill label="‹ Back" onPress={() => navigation.goBack()} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</Text>
        <Muted style={{ marginTop: 10 }}>
          Sign in with Apple, Google, or email. Apple and Google stay unavailable until their client IDs are configured.
        </Muted>
        <Pressable style={styles.apple} onPress={() => void onApple()}>
          <Text style={styles.appleText}> Sign in with Apple</Text>
        </Pressable>
        <Pressable style={styles.google} onPress={() => void onGoogle()}>
          <Text style={styles.googleText}>Continue with Google</Text>
        </Pressable>
        <View style={{ height: 12 }} />
        <PrimaryButton
          title={mode === 'signup' ? 'Continue with email' : 'Sign in with email'}
          onPress={() => navigation.navigate('EmailAuth', { mode })}
          loading={busy}
        />
        {mode === 'login' ? (
          <Pressable onPress={() => navigation.navigate('PasswordReset')} style={{ marginTop: 16 }}>
            <Text style={styles.link}>Forgot password?</Text>
          </Pressable>
        ) : null}
        <Muted style={styles.legal}>
          By continuing you agree to the{' '}
          <Text style={styles.link} onPress={() => void Linking.openURL(TERMS_URL)}>
            Terms
          </Text>{' '}
          and{' '}
          <Text style={styles.link} onPress={() => void Linking.openURL(PRIVACY_URL)}>
            Privacy Policy
          </Text>
          .
        </Muted>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingTop: 8 },
  body: { paddingHorizontal: 20, paddingTop: 36 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  apple: {
    marginTop: 32,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appleText: { color: '#000', fontWeight: '700', fontSize: 17 },
  google: {
    marginTop: 12,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleText: { color: '#1f1f1f', fontWeight: '700', fontSize: 17 },
  legal: { textAlign: 'center', marginTop: 22, fontSize: 12 },
  link: { color: '#ff7aa8', fontWeight: '700', textAlign: 'center' },
});
