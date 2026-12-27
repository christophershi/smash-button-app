import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/AuthContext';
import { PremiumProvider } from './src/PremiumContext';
import { RootNavigator } from './src/RootNavigator';

export default function App() {
  return (
    <AuthProvider>
      <PremiumProvider>
        <StatusBar style="light" />
        <RootNavigator />
      </PremiumProvider>
    </AuthProvider>
  );
}
