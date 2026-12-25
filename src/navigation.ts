export type RootStackParamList = {
  Welcome: undefined;
  AgeGate: undefined;
  AgeBlocked: undefined;
  SignIn: { mode: 'signup' | 'login' };
  EmailAuth: { mode: 'signup' | 'login' };
  PasswordReset: undefined;
  PasswordUpdate: { token?: string };
  ProfileSetup: { edit?: boolean } | undefined;
  FriendsSetup: undefined;
  InviteError: undefined;
  Main: undefined;
  FriendDetail: { friendId: number; name: string };
  AddButton: { friendId: number; name: string };
  Smash: { friendId: number; name: string; buttonId: number };
  Match: { matchId: number; friendId: number; friendName: string; label: string };
  AddFriends: undefined;
  Report: { userId: number; name: string };
  Premium: undefined;
  AutoPress: { friendId: number; name: string };
};

export type TabParamList = {
  Home: undefined;
  Friends: undefined;
  Settings: undefined;
};
