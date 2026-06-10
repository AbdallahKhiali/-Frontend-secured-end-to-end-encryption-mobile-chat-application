import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, shadow, spacing } from '../theme';

// Métadonnées d'affichage par onglet (icône + label).
const TABS = {
  Conversations: { icon: '💬', label: 'Chats' },
  Contacts: { icon: '👥', label: 'Contacts' },
  Profile: { icon: '👤', label: 'Profil' },
};

/**
 * Barre d'onglets flottante (pill) façon apps premium.
 * Branchée via la prop `tabBar` du Bottom Tab Navigator.
 */
export default function FloatingTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
      <View style={styles.pill}>
        {state.routes.map((route, index) => {
          const meta = TABS[route.name] || { icon: '•', label: route.name };
          const focused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={focused ? { selected: true } : {}}
              style={[styles.tab, focused && styles.tabActive]}
            >
              <Text style={[styles.icon, focused && styles.iconActive]}>{meta.icon}</Text>
              {focused ? <Text style={styles.label}>{meta.label}</Text> : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...shadow.floating,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radius.pill,
    marginHorizontal: 2,
  },
  tabActive: { backgroundColor: colors.primarySoft },
  icon: { fontSize: 20, opacity: 0.5 },
  iconActive: { opacity: 1 },
  label: { marginLeft: spacing.sm, color: colors.primary, fontWeight: '700', fontSize: 14 },
});
