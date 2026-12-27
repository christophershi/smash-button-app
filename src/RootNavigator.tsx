import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from './AuthContext';
import { PushBootstrap } from './PushBootstrap';
import { navigationRef } from './navigationRef';
import { colors } from './theme';
import type { RootStackParamList, TabParamList } from './navigation';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { AgeGateScreen } from './screens/AgeGateScreen';
import { AgeBlockedScreen } from './screens/AgeBlockedScreen';
import { SignInScreen } from './screens/SignInScreen';
import { EmailAuthScreen } from './screens/EmailAuthScreen';
import { PasswordResetScreen } from './screens/PasswordResetScreen';
import { PasswordUpdateScreen } from './screens/PasswordUpdateScreen';
import { ProfileSetupScreen } from './screens/ProfileSetupScreen';
import { FriendsSetupScreen } from './screens/FriendsSetupScreen';
import { InviteErrorScreen } from './screens/InviteErrorScreen';
import { HomeScreen } from './screens/HomeScreen';
import { FriendsScreen } from './screens/FriendsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { FriendDetailScreen } from './screens/FriendDetailScreen';
import { AddButtonScreen } from './screens/AddButtonScreen';
import { SmashScreen } from './screens/SmashScreen';
import { MatchScreen } from './screens/MatchScreen';
import { AddFriendsScreen } from './screens/AddFriendsScreen';
import { ReportScreen } from './screens/ReportScreen';
import { PremiumScreen } from './screens/PremiumScreen';
import { AutoPressScreen } from './screens/AutoPressScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tab,
          borderTopColor: colors.line,
          height: 84,
        },
        tabBarActiveTintColor: colors.pink,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ color }}>⌂</Text> }} />
      <Tab.Screen name="Friends" component={FriendsScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ color }}>☺</Text> }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarIcon: ({ color }) => <Text style={{ color }}>⚙</Text> }} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { ready, user, token, ageBlocked, onboarded, inviteError } = useAuth();
  if (!ready) {
    return null;
  }

  const signedIn = Boolean(user && token);
  const initial: keyof RootStackParamList = ageBlocked
    ? 'AgeBlocked'
    : signedIn && !onboarded
      ? inviteError
        ? 'InviteError'
        : 'FriendsSetup'
      : signedIn
        ? 'Main'
        : 'Welcome';

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={{
        ...DarkTheme,
        colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, text: colors.text },
      }}
    >
      <PushBootstrap />
      <Stack.Navigator initialRouteName={initial} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="AgeGate" component={AgeGateScreen} />
        <Stack.Screen name="AgeBlocked" component={AgeBlockedScreen} />
        <Stack.Screen name="SignIn" component={SignInScreen} />
        <Stack.Screen name="EmailAuth" component={EmailAuthScreen} />
        <Stack.Screen name="PasswordReset" component={PasswordResetScreen} />
        <Stack.Screen name="PasswordUpdate" component={PasswordUpdateScreen} />
        <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
        <Stack.Screen name="FriendsSetup" component={FriendsSetupScreen} />
        <Stack.Screen name="InviteError" component={InviteErrorScreen} />
        <Stack.Screen name="Main" component={Tabs} />
        <Stack.Screen name="FriendDetail" component={FriendDetailScreen} />
        <Stack.Screen name="AddButton" component={AddButtonScreen} />
        <Stack.Screen name="Smash" component={SmashScreen} />
        <Stack.Screen name="Match" component={MatchScreen} />
        <Stack.Screen name="AddFriends" component={AddFriendsScreen} />
        <Stack.Screen name="Report" component={ReportScreen} />
        <Stack.Screen name="Premium" component={PremiumScreen} />
        <Stack.Screen name="AutoPress" component={AutoPressScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
