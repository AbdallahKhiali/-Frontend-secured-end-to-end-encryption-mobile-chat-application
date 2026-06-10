import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import ConversationsScreen from '../screens/conversations/ConversationsScreen';
import ContactsScreen from '../screens/contacts/ContactsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import FloatingTabBar from '../components/FloatingTabBar';

const Tab = createBottomTabNavigator();

// Onglets principaux (barre flottante en pilule). Les noms d'écrans
// ('Conversations', 'Contacts') restent identiques pour préserver les
// appels navigation.navigate existants.
export default function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tab.Screen name="Conversations" component={ConversationsScreen} />
      <Tab.Screen name="Contacts" component={ContactsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
