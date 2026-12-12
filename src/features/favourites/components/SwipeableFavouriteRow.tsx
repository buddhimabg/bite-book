import React, { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { Icon } from '../../../components/Icon';
import { makeStyles, useAppTheme } from '../../../theme/useTheme';
import { thumbnailUrl } from '../../recipes/components/RecipeCard';
import { describeMeal, MealSummary } from '../../recipes/model';
import { FavouriteButton } from './FavouriteButton';

const ACTION_WIDTH = 104;

interface RowProps {
  meal: MealSummary;
  onPress: (mealId: string) => void;
  onRemove: (mealId: string) => void;
}

/** Red "Remove" panel that slides and fades in as the row is swiped left. */
const RemoveAction = ({
  progress,
  onPress,
}: {
  progress: SharedValue<number>;
  onPress: () => void;
}) => {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.4, 1], [0, 0.8, 1]),
    transform: [
      {
        translateX: interpolate(progress.value, [0, 1], [ACTION_WIDTH / 2, 0]),
      },
    ],
  }));
  return (
    <Animated.View style={[styles.actionWrap, animatedStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Remove from favourites"
        onPress={onPress}
        style={styles.action}
      >
        <Icon name="trash-2" size={24} color={colors.onPrimary} />
        <Text style={styles.actionText}>Remove</Text>
      </Pressable>
    </Animated.View>
  );
};

const SwipeableFavouriteRowComponent = ({
  meal,
  onPress,
  onRemove,
}: RowProps) => {
  const styles = useStyles();

  return (
    <ReanimatedSwipeable
      friction={1.6}
      rightThreshold={ACTION_WIDTH / 2}
      overshootRight={false}
      containerStyle={styles.swipeContainer}
      renderRightActions={(progress, _translation, methods) => (
        <RemoveAction
          progress={progress}
          onPress={() => {
            methods.close();
            onRemove(meal.id);
          }}
        />
      )}
    >
      {/* The heart is a sibling of the row's pressable so buttons are never nested. */}
      <View style={styles.row}>
        <Pressable
          testID={`favourite-row-${meal.id}`}
          accessibilityRole="button"
          accessibilityLabel={`${meal.name}, ${describeMeal(meal)}`}
          accessibilityHint="Swipe left to remove"
          onPress={() => onPress(meal.id)}
          style={styles.rowMain}
        >
          {meal.thumbnail ? (
            <Image
              source={{ uri: thumbnailUrl(meal.thumbnail, 'small') }}
              accessibilityIgnoresInvertColors
              style={styles.thumb}
            />
          ) : (
            <View style={styles.thumb} />
          )}
          <View style={styles.text}>
            <Text style={styles.title} numberOfLines={2}>
              {meal.name}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {describeMeal(meal)}
            </Text>
          </View>
        </Pressable>
        <FavouriteButton
          variant="plain"
          isFavourite
          mealName={meal.name}
          onToggle={() => onRemove(meal.id)}
        />
      </View>
    </ReanimatedSwipeable>
  );
};

export const SwipeableFavouriteRow = memo(SwipeableFavouriteRowComponent);

const useStyles = makeStyles(({ colors, radius, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    swipeContainer: { borderRadius: radius.lg },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.sm,
      paddingRight: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
    },
    rowMain: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    thumb: {
      width: 80,
      height: 80,
      borderRadius: radius.md,
      backgroundColor: colors.skeleton,
    },
    text: { flex: 1, gap: 4 },
    title: {
      fontFamily: fonts.serifSemiBold,
      fontSize: fontSize.lg,
      color: colors.text,
    },
    meta: {
      fontFamily: fonts.sans,
      fontSize: fontSize.sm,
      color: colors.textMuted,
    },
    actionWrap: { width: ACTION_WIDTH, marginLeft: -radius.lg },
    action: {
      flex: 1,
      paddingLeft: radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      backgroundColor: colors.danger,
      borderTopRightRadius: radius.lg,
      borderBottomRightRadius: radius.lg,
    },
    actionText: {
      fontFamily: fonts.sansSemiBold,
      fontSize: fontSize.sm,
      color: colors.onPrimary,
    },
  }),
);
