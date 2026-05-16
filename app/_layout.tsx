/**
 * Root layout — App entry point with providers
 * Converted from Flutter: main.dart (MyApp + MultiProvider)
 */

import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../constants/colors';
import { AuthProvider } from '../context/AuthContext';
import { UserProvider } from '../context/UserContext';
import { CaptainProvider } from '../context/CaptainContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <UserProvider>
        <StatusBar style="light" />
        <CaptainProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.white },
              animation: 'slide_from_right',
            }}
          />
        </CaptainProvider>
      </UserProvider>
    </AuthProvider>
  );
}
