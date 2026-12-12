import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { fonts } from '../theme/tokens';

interface LogoProps {
  size?: number;
  color: string;
}

/** The "BITEBOOK" wordmark, set in the distressed Rubik Dirt typeface. */
export const Logo = ({ size = 28, color }: LogoProps) => (
  <Text
    accessibilityRole="header"
    accessibilityLabel="BiteBook"
    style={[styles.logo, { fontSize: size, color }]}
  >
    BITEBOOK
  </Text>
);

const styles = StyleSheet.create({
  logo: { fontFamily: fonts.logo, letterSpacing: 1 },
});
