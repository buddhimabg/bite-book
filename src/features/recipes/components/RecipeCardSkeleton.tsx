import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { makeStyles } from '../../../theme/useTheme';
import { IMAGE_RATIO } from './RecipeCard';

/** Grey placeholder card shown while the first page loads. Pulses gently. */
export const RecipeCardSkeleton = ({ width }: { width: number }) => {
  const styles = useStyles();
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.55, { duration: 700 }), -1, true);
  }, [opacity]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[styles.card, { width }, pulse]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.image, { height: width * IMAGE_RATIO }]} />
      <View style={styles.body}>
        <View style={[styles.line, styles.lineLong]} />
        <View style={[styles.line, styles.lineShort]} />
      </View>
    </Animated.View>
  );
};

const useStyles = makeStyles(({ colors, radius, spacing }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      overflow: 'hidden',
    },
    image: { backgroundColor: colors.skeleton },
    body: { padding: spacing.md, gap: spacing.sm },
    line: { height: 14, borderRadius: 7, backgroundColor: colors.skeleton },
    lineLong: { width: '72%' },
    lineShort: { width: '48%', height: 10 },
  }),
);
