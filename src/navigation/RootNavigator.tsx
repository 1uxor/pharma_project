import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Colors, FontFamily } from '../theme';
import { TabNavigator } from './TabNavigator';
import { PharmacyDetailScreen } from '../screens/PharmacyDetailScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors.background,
        },
        headerTintColor: Colors.primary,
        headerTitleStyle: {
          fontFamily: FontFamily.semiBold,
          color: Colors.textPrimary,
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: Colors.background,
        },
        animation: 'ios_from_right',
      }}
    >
      <Stack.Screen
        name="Tabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PharmacyDetail"
        component={PharmacyDetailScreen}
        options={({ route }) => ({
          title: route.params.pharmacy.name,
          headerBackTitle: '',
        })}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Paramètres',
          headerBackTitle: '',
        }}
      />
    </Stack.Navigator>
  );
}
