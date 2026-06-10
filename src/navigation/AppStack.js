import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AppTabs from './AppTabs';
import ChatScreen from '../screens/chat/ChatScreen';
import AddContactScreen from '../screens/contacts/AddContactScreen';
import VerifyScreen from '../screens/VerifyScreen';
import { colors, typography } from '../theme';

const Stack = createNativeStackNavigator();

// Pile principale (authentifié) : les onglets + les écrans poussés par-dessus.
// Les noms 'Chat', 'AddContact', 'Verify' sont conservés (navigation inchangée).
export default function AppStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerShadowVisible: false,
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text, fontWeight: '700', fontSize: 17 },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Conversation' }} />
      <Stack.Screen
        name="AddContact"
        component={AddContactScreen}
        options={{ title: 'Ajouter un contact' }}
      />
      <Stack.Screen name="Verify" component={VerifyScreen} options={{ title: 'Vérifier l’identité' }} />
    </Stack.Navigator>
  );
}
