import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Avatar, Field, Muted, Pill, PrimaryButton, Screen } from '../components/ui';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileSetup'>;

export function ProfileSetupScreen({ navigation, route }: Props) {
  const editing = Boolean(route.params?.edit);
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.displayName && user.displayName !== 'Friend' ? user.displayName : '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setAvatarUrl(result.assets[0].uri);
    }
  };

  const submit = async () => {
    if (!name.trim()) {
      setError('Display name is required');
      return;
    }
    setBusy(true);
    const result = await api.updateProfile({ displayName: name.trim(), avatarUrl });
    setBusy(false);
    if (!result.success) {
      setError(result.error ?? 'Unable to save profile');
      return;
    }
    await refreshUser();
    if (editing) {
      navigation.goBack();
      return;
    }
    navigation.replace('FriendsSetup');
  };

  return (
    <Screen>
      <View style={styles.top}>
        <Pill label="‹ Back" onPress={() => navigation.goBack()} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>How should friends see you?</Text>
        <Muted style={{ marginTop: 10 }}>Pick a photo or keep your initial. This is what friends see on your buttons.</Muted>
        <View style={styles.avatar}>
          <Avatar name={name || 'A'} size={108} seed={user?.id ?? 1} />
          <Pressable onPress={() => void pickPhoto()}>
            <Text style={styles.photo}>Add a photo</Text>
          </Pressable>
        </View>
        <Text style={styles.label}>DISPLAY NAME</Text>
        <Field value={name} onChangeText={setName} placeholder="Alex" />
        <Muted style={{ marginTop: 8, fontSize: 12 }}>Use the name your friends already know you by.</Muted>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
      <View style={styles.footer}>
        <PrimaryButton title={editing ? 'Save' : 'Continue'} onPress={() => void submit()} loading={busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingTop: 8 },
  body: { paddingHorizontal: 20, paddingTop: 22, flex: 1 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  avatar: { alignItems: 'center', marginTop: 28 },
  photo: { color: '#ff7aa8', fontWeight: '700', fontSize: 15, marginTop: 14 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginTop: 28, marginBottom: 8 },
  error: { color: colors.danger, marginTop: 12 },
  footer: { paddingHorizontal: 20, paddingBottom: 28 },
});
