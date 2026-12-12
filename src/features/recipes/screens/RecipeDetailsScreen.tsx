import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../../components/Button';
import { CurvedHeader } from '../../../components/CurvedHeader';
import { Icon, IconName } from '../../../components/Icon';
import { IconButton } from '../../../components/IconButton';
import { StateView } from '../../../components/StateView';
import type { AppScreenProps } from '../../../navigation/types';
import { makeStyles, useAppTheme } from '../../../theme/useTheme';
import { maxContentWidth } from '../../../theme/tokens';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { useFavourite } from '../../favourites/useFavourite';
import { useGetMealByIdQuery } from '../api/mealDbApi';
import { thumbnailUrl } from '../components/RecipeCard';
import type { Ingredient, MealSummary } from '../model';

const HEADER_TOP_SPACE = 76;
const CURVE_DEPTH = 60;

export const RecipeDetailsScreen = ({
  navigation,
  route,
}: AppScreenProps<'RecipeDetails'>) => {
  const { mealId } = route.params;
  const theme = useAppTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const {
    data: meal,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useGetMealByIdQuery(mealId);

  // The favourites list stores only the summary, not ingredients and steps.
  const summary = useMemo<MealSummary | null>(
    () =>
      meal
        ? {
            id: meal.id,
            name: meal.name,
            thumbnail: meal.thumbnail,
            category: meal.category,
            area: meal.area,
          }
        : null,
    [meal],
  );
  const { isFavourite, toggle } = useFavourite(summary);

  const imageSize = Math.min(width * 0.58, 280);
  // Long names wrap, so the header grows with the measured title block.
  const [titleBlockHeight, setTitleBlockHeight] = useState(100);
  const overlap = imageSize * 0.45;
  const headerHeight =
    insets.top +
    HEADER_TOP_SPACE +
    titleBlockHeight +
    overlap +
    CURVE_DEPTH / 2;

  const topBar = (
    <View style={[styles.topBar, { top: insets.top + 12 }]}>
      <IconButton
        icon="arrow-left"
        accessibilityLabel="Go back"
        color={theme.colors.onPrimary}
        backgroundColor={theme.colors.headerTint}
        onPress={() => navigation.goBack()}
      />
      {summary ? (
        <FavouriteButton
          variant="header"
          isFavourite={isFavourite}
          onToggle={toggle}
          mealName={summary.name}
        />
      ) : null}
    </View>
  );

  if (isLoading || isError || !meal) {
    return (
      <View style={styles.root}>
        <CurvedHeader height={insets.top + 160} curveDepth={40} />
        {topBar}
        <View style={styles.center}>
          {isLoading ? (
            <ActivityIndicator size="large" color={theme.colors.primary} />
          ) : isError ? (
            <StateView
              tone="danger"
              icon="cloud-off"
              title="Couldn’t load this recipe"
              message="Check your connection and try again."
              actionLabel={isFetching ? 'Loading…' : 'Try again'}
              actionIcon="refresh-cw"
              onAction={refetch}
            />
          ) : (
            <StateView
              icon="search"
              title="Recipe not found"
              message="This recipe is no longer available on TheMealDB."
              actionLabel="Go back"
              actionVariant="outline"
              onAction={() => navigation.goBack()}
            />
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{
          paddingBottom: insets.bottom + theme.spacing.xl,
        }}
      >
        <CurvedHeader height={headerHeight} curveDepth={CURVE_DEPTH}>
          <View
            style={[
              styles.headerContent,
              { marginTop: insets.top + HEADER_TOP_SPACE },
            ]}
            onLayout={event =>
              setTitleBlockHeight(event.nativeEvent.layout.height)
            }
          >
            <Text style={styles.title} accessibilityRole="header">
              {meal.name}
            </Text>
            <View style={styles.tags}>
              {meal.category ? <Tag icon="tag" label={meal.category} /> : null}
              {meal.area ? <Tag icon="map-pin" label={meal.area} /> : null}
            </View>
          </View>
        </CurvedHeader>

        {/* The photo straddles the curved edge of the header. */}
        <View style={[styles.imageWrap, { marginTop: -overlap }]}>
          {meal.thumbnail ? (
            <Image
              source={{ uri: thumbnailUrl(meal.thumbnail, 'large') }}
              accessibilityLabel={meal.name}
              accessibilityIgnoresInvertColors
              style={[
                styles.image,
                {
                  width: imageSize,
                  height: imageSize,
                  borderRadius: imageSize / 2,
                },
              ]}
            />
          ) : null}
        </View>

        <View style={styles.content}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Ingredients
            </Text>
            <Text style={styles.sectionMeta}>
              {meal.ingredients.length} items
            </Text>
          </View>
        </View>

        <FlatList
          horizontal
          data={meal.ingredients}
          keyExtractor={(item, index) => `${item.name}-${index}`}
          renderItem={({ item }) => <IngredientTile ingredient={item} />}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.ingredients}
        />

        <View style={styles.content}>
          <Text
            style={[styles.sectionTitle, styles.instructionsTitle]}
            accessibilityRole="header"
          >
            Instructions
          </Text>
          {meal.steps.map((step, index) => (
            <View key={`step-${index}`} style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}

          {meal.youtubeUrl ? (
            <Button
              title="Watch on YouTube"
              icon="youtube"
              onPress={() => Linking.openURL(meal.youtubeUrl as string)}
              style={styles.youtube}
            />
          ) : null}
        </View>
      </ScrollView>
      {topBar}
    </View>
  );
};

const Tag = ({ icon, label }: { icon: IconName; label: string }) => {
  const { colors } = useAppTheme();
  const styles = useStyles();
  return (
    <View style={styles.tag}>
      <Icon name={icon} size={18} color={colors.onPrimary} />
      <Text style={styles.tagText}>{label}</Text>
    </View>
  );
};

const IngredientTile = ({ ingredient }: { ingredient: Ingredient }) => {
  const styles = useStyles();
  return (
    <View
      style={styles.tile}
      accessible
      accessibilityLabel={`${ingredient.name}, ${ingredient.measure}`}
    >
      <View style={styles.tileLetter}>
        <Text style={styles.tileLetterText}>
          {ingredient.name.charAt(0).toUpperCase()}
        </Text>
      </View>
      <Text style={styles.tileName} numberOfLines={2}>
        {ingredient.name}
      </Text>
      {ingredient.measure ? (
        <Text style={styles.tileMeasure} numberOfLines={1}>
          {ingredient.measure}
        </Text>
      ) : null}
    </View>
  );
};

const useStyles = makeStyles(({ colors, radius, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.surface },
    center: { flex: 1, justifyContent: 'center' },
    topBar: {
      position: 'absolute',
      left: spacing.lg,
      right: spacing.lg,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    headerContent: {
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: fontSize.display,
      lineHeight: 40,
      color: colors.onPrimary,
      textAlign: 'center',
    },
    tags: {
      marginTop: spacing.sm,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: spacing.xs,
    },
    tag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.pill,
      backgroundColor: colors.headerTint,
    },
    tagText: {
      fontFamily: fonts.sansMedium,
      fontSize: fontSize.md,
      color: colors.onPrimary,
    },
    imageWrap: { alignItems: 'center' },
    image: {
      backgroundColor: colors.skeleton,
      borderWidth: 6,
      borderColor: colors.surface,
    },
    content: {
      width: '100%',
      maxWidth: maxContentWidth + 160,
      alignSelf: 'center',
      paddingHorizontal: spacing.lg,
    },
    sectionHeader: {
      marginTop: spacing.xl,
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
    },
    sectionTitle: {
      fontFamily: fonts.display,
      fontSize: fontSize.xxl,
      color: colors.text,
    },
    sectionMeta: {
      fontFamily: fonts.sans,
      fontSize: fontSize.md,
      color: colors.textMuted,
    },
    ingredients: {
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
    tile: {
      width: 96,
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xs,
      borderRadius: radius.lg,
      backgroundColor: colors.input,
    },
    tileLetter: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.xs,
    },
    tileLetterText: {
      fontFamily: fonts.display,
      fontSize: fontSize.lg,
      color: colors.primary,
    },
    tileName: {
      fontFamily: fonts.serifSemiBold,
      fontSize: fontSize.sm + 1,
      color: colors.text,
      textAlign: 'center',
    },
    tileMeasure: {
      marginTop: 2,
      fontFamily: fonts.sansMedium,
      fontSize: fontSize.sm,
      color: colors.primary,
      textAlign: 'center',
    },
    instructionsTitle: { marginTop: spacing.md, marginBottom: spacing.md },
    step: {
      flexDirection: 'row',
      gap: spacing.md,
      marginBottom: spacing.md,
    },
    stepNumber: {
      width: 28,
      height: 28,
      borderRadius: 14,
      marginTop: 2,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepNumberText: {
      fontFamily: fonts.sansSemiBold,
      fontSize: fontSize.sm,
      color: colors.onPrimary,
    },
    stepText: {
      flex: 1,
      fontFamily: fonts.serif,
      fontSize: fontSize.md + 1,
      lineHeight: 26,
      color: colors.textMuted,
    },
    youtube: { marginTop: spacing.lg },
  }),
);
