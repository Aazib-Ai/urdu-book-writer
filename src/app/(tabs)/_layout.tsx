import { Tabs } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';

export default function TabLayout() {
  const { t } = useTranslation();

  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('navigation.library'),
          tabBarLabel: t('navigation.library'),
        }}
      />
      <Tabs.Screen
        name="write"
        options={{
          title: t('navigation.write'),
          tabBarLabel: t('navigation.write'),
          headerShown: true,
        }}
      />
      <Tabs.Screen
        name="outline"
        options={{
          title: t('navigation.outline'),
          tabBarLabel: t('navigation.outline'),
          headerShown: true,
        }}
      />
      <Tabs.Screen
        name="preview"
        options={{
          title: t('navigation.preview'),
          tabBarLabel: t('navigation.preview'),
          headerShown: true,
        }}
      />
    </Tabs>
  );
}
