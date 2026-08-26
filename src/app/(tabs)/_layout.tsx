import { Tabs } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { Icon } from '../../design-system/components/Icon';
import { tokens } from '../../design-system/tokens';

export default function TabLayout() {
  const { t, i18n } = useTranslation();
  const isUrdu = i18n.language === 'ur';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: tokens.colors.light.primary,
        tabBarInactiveTintColor: tokens.colors.light.textSecondary,
        tabBarActiveBackgroundColor: tokens.colors.light.accent,
        tabBarItemStyle: styles.tabBarItem,
        tabBarLabelStyle: [
          styles.tabBarLabel,
          isUrdu ? { fontFamily: 'Noto Nastaliq Urdu' } : undefined,
        ],
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('navigation.library'),
          tabBarLabel: t('navigation.library'),
          tabBarIcon: ({ color, size, focused }) => (
            <Icon name={focused ? 'book' : 'book-outline'} color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="write"
        options={{
          title: t('navigation.write'),
          tabBarLabel: t('navigation.write'),
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => (
            <Icon
              name={focused ? 'pencil' : 'pencil-outline'}
              color={color as string}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="outline"
        options={{
          title: t('navigation.outline'),
          tabBarLabel: t('navigation.outline'),
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => (
            <Icon
              name={focused ? 'file-tray-full' : 'file-tray-full-outline'}
              color={color as string}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="preview"
        options={{
          title: t('navigation.preview'),
          tabBarLabel: t('navigation.preview'),
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => (
            <Icon
              name={focused ? 'document-text' : 'document-text-outline'}
              color={color as string}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 16,
    left: 20,
    right: 20,
    elevation: 8,
    borderRadius: 20,
    height: 58,
    backgroundColor: tokens.colors.light.surface,
    borderTopWidth: 0,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    paddingBottom: 4,
    paddingTop: 4,
  },
  tabBarItem: {
    borderRadius: 14,
    marginHorizontal: 4,
    marginVertical: 4,
  },
  tabBarLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
});
