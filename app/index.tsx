/**
 * Auth check / splash screen — routes based on login state
 * Converted from Flutter: main.dart (AuthCheck widget)
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Colors } from '../constants/colors';

export default function IndexScreen() {
  const { isLoading, isLoggedIn, isCustomer, checkAuthStatus } = useAuth();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (isLoggedIn) {
     if (isCustomer) {
        return <Redirect href="/(customer)" />;
     } else {
        return <Redirect href="/(captain)" />;
     }
  }

  return <Redirect href="/auth/login" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
