/**
 * Gradient background blobs used on auth screens
 * Converted from Flutter: LoginScreen gradient decorations
 */

import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';

interface Props {
  primaryColor?: string;
}

export default function GradientBackground({ primaryColor = '#F44336' }: Props) {
  const { width } = useWindowDimensions();

  return (
    <>
      {/* Top-right red blob */}
      <View
        style={[
          styles.blob,
          {
            top: -100,
            right: -100,
            width: 300,
            height: 300,
            backgroundColor: primaryColor,
            opacity: 0.08,
          },
        ]}
      />
      {/* Bottom-left blue blob */}
      <View
        style={[
          styles.blob,
          {
            bottom: -50,
            left: -50,
            width: 250,
            height: 250,
            backgroundColor: '#2196F3',
            opacity: 0.06,
          },
        ]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: 'absolute',
    borderRadius: 999,
  },
});
