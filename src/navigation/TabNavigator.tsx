import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Colors, FontFamily, FontSize } from '../theme';
import { MapScreen } from '../screens/MapScreen';
import { ListScreen } from '../screens/ListScreen';
import { DutyPharmaciesScreen } from '../screens/DutyPharmaciesScreen';
import { MedicineSearchScreen } from '../screens/MedicineSearchScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import type { TabParamList, RootStackParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

interface TabNavigatorProps {
  navigation: NativeStackNavigationProp<RootStackParamList>;
}

function TabIcon({
  symbol,
  focused,
  isDuty,
}: {
  symbol: string;
  focused: boolean;
  isDuty?: boolean;
}) {
  const color = focused
    ? isDuty
      ? Colors.duty
      : Colors.primary
    : Colors.textTertiary;

  return (
    <Text style={{ fontSize: 20, color }}>
      {symbol}
    </Text>
  );
}

export function TabNavigator({ navigation }: TabNavigatorProps) {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textTertiary,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{
          tabBarLabel: t('tabs.map'),
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="🗺" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Pharmacies"
        component={ListScreen}
        options={{
          tabBarLabel: t('tabs.pharmacies'),
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="📋" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Duty"
        component={DutyPharmaciesScreen}
        options={{
          tabBarLabel: t('tabs.duty'),
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="🌙" focused={focused} isDuty />
          ),
          tabBarActiveTintColor: Colors.duty,
        }}
      />
      <Tab.Screen
        name="Medicines"
        component={MedicineSearchScreen}
        options={{
          tabBarLabel: t('tabs.medicines'),
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol="💊" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          tabBarLabel: t('tabs.favorites'),
          tabBarIcon: ({ focused }) => (
            <TabIcon symbol={focused ? '♥' : '♡'} focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.surface,
    borderTopColor: Colors.border,
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 0 : 4,
    height: Platform.OS === 'ios' ? 82 : 60,
    ...{
      shadowColor: 'rgba(27, 35, 32, 0.10)',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 1,
      shadowRadius: 8,
      elevation: 8,
    },
  },
  tabLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    marginTop: -2,
  },
  tabItem: {
    paddingTop: 4,
  },
});
