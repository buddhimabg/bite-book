import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Icon } from '../../../components/Icon';
import { useAppTheme } from '../../../theme/useTheme';
import { touchTarget } from '../../../theme/tokens';

type Variant = 'card' | 'header' | 'plain';

interface FavouriteButtonProps {
  isFavourite: boolean;
  onToggle: () => void;
  mealName: string;
  variant?: Variant;
  size?: number;
}

/**
 * Heart toggle with a small Reanimated "pop". Feather has no filled heart,
 * so the saved state is shown by swapping the background and icon colours.
 */
export const FavouriteButton = ({
  isFavourite,
  onToggle,
  mealName,
  variant = 'card',
  size = touchTarget,
}: FavouriteButtonProps) => {
  const { colors } = useAppTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSequence(
      withTiming(1.25, { duration: 110 }),
      withSpring(1, { damping: 6, stiffness: 220 }),
    );
    onToggle();
  };

  const palette: Record<Variant, { bg: string; icon: string }> = {
    card: isFavourite
      ? { bg: colors.primary, icon: colors.onPrimary }
      : { bg: colors.surface, icon: colors.primary },
    header: isFavourite
      ? { bg: colors.surface, icon: colors.primary }
      : { bg: colors.headerTint, icon: colors.onPrimary },
    plain: isFavourite
      ? { bg: colors.primarySoft, icon: colors.primary }
      : { bg: 'transparent', icon: colors.textMuted },
  };
  const { bg, icon } = palette[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isFavourite }}
      accessibilityLabel={
        isFavourite
          ? `Remove ${mealName} from favourites`
          : `Save ${mealName} to favourites`
      }
      hitSlop={Math.max(0, (touchTarget - size) / 2)}
      onPress={handlePress}
    >
      <Animated.View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            backgroundColor: bg,
          },
          variant === 'header' ? styles.rounded : { borderRadius: size / 2 },
          variant === 'card' && styles.shadow,
          animatedStyle,
        ]}
      >
        <Icon name="heart" size={Math.round(size * 0.48)} color={icon} />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  rounded: { borderRadius: 16 },
  shadow: {
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});
