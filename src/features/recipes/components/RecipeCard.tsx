import React, { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { makeStyles } from '../../../theme/useTheme';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { useFavourite } from '../../favourites/useFavourite';
import { describeMeal, MealSummary } from '../model';

interface RecipeCardProps {
  meal: MealSummary;
  width: number;
  onPress: (mealId: string) => void;
}

export const IMAGE_RATIO = 0.7;

/** TheMealDB serves smaller copies of every image at <url>/small and <url>/medium. */
export const thumbnailUrl = (url: string, size: 'small' | 'medium' | 'large') =>
  `${url}/${size}`;

const RecipeCardComponent = ({ meal, width, onPress }: RecipeCardProps) => {
  const styles = useStyles();
  const { isFavourite, toggle } = useFavourite(meal);
  const imageStyle = [styles.image, { height: width * IMAGE_RATIO }];

  // The heart sits beside the card's pressable, not inside it, so the two
  // buttons are never nested (better for screen readers, and valid HTML on web).
  return (
    <View style={{ width }}>
      <Pressable
        testID={`recipe-card-${meal.id}`}
        accessibilityRole="button"
        accessibilityLabel={`${meal.name}, ${describeMeal(meal)}`}
        onPress={() => onPress(meal.id)}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        {meal.thumbnail ? (
          <Image
            source={{ uri: thumbnailUrl(meal.thumbnail, 'medium') }}
            accessibilityIgnoresInvertColors
            style={imageStyle}
          />
        ) : (
          <View style={imageStyle} />
        )}
        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={1}>
            {meal.name}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {describeMeal(meal) || 'Recipe'}
          </Text>
        </View>
      </Pressable>
      <View style={styles.heart}>
        <FavouriteButton
          isFavourite={isFavourite}
          onToggle={toggle}
          mealName={meal.name}
        />
      </View>
    </View>
  );
};

export const RecipeCard = memo(RecipeCardComponent);

const useStyles = makeStyles(({ colors, radius, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      overflow: 'hidden',
    },
    pressed: { opacity: 0.85 },
    image: { width: '100%', backgroundColor: colors.skeleton },
    heart: { position: 'absolute', top: spacing.sm, right: spacing.sm },
    body: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      gap: 2,
    },
    title: {
      fontFamily: fonts.serifSemiBold,
      fontSize: fontSize.lg,
      color: colors.text,
    },
    meta: {
      fontFamily: fonts.sans,
      fontSize: fontSize.sm - 1,
      color: colors.textMuted,
    },
  }),
);
