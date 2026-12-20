import React from 'react';
import { Tabs } from 'expo-router';
import { useTheme } from '../../src/theme/useTheme';
import { F } from '../../src/components/ui';

export default function TabsLayout() {
  const t = useTheme();
  const opts = (title: string) => ({ title, tabBarLabelStyle: { fontFamily: F.regular, fontSize: 12 }, tabBarIcon: () => null });
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: t.deep, tabBarStyle: { backgroundColor: t.card } }}>
      <Tabs.Screen name="index" options={opts('خانه')} />
      <Tabs.Screen name="ingredients" options={opts('مواد اولیه')} />
      <Tabs.Screen name="products" options={opts('محصولات')} />
      <Tabs.Screen name="production" options={opts('تولید')} />
      <Tabs.Screen name="reports" options={opts('گزارش‌ها')} />
    </Tabs>
  );
}
