import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { CurvedHeader } from '../../../components/CurvedHeader';
import { StateView } from '../../../components/StateView';
import type { TabScreenProps } from '../../../navigation/types';
import { makeStyles } from '../../../theme/useTheme';
import { maxContentWidth } from '../../../theme/tokens';
import type { MealSummary } from '../../recipes/model';
import { SwipeableFavouriteRow } from '../components/SwipeableFavouriteRow';
import { favouriteRemoved, selectFavourites } from '../favouritesSlice';

export const FavouritesScreen = ({
  navigation,
}: TabScreenProps<'Favourites'>) => {
  const dispatch = useAppDispatch();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const favourites = useAppSelector(selectFavourites);

  const openDetails = useCallback(
    (mealId: string) => navigation.navigate('RecipeDetails', { mealId }),
    [navigation],
  );
  const remove = useCallback(
    (mealId: string) => dispatch(favouriteRemoved(mealId)),
    [dispatch],
  );

  const count = favourites.length;
  const subtitle =
    count === 0
      ? 'No saved recipes yet'
      : `${count} saved ${
          count === 1 ? 'recipe' : 'recipes'
        } · swipe left to remove`;

  return (
    <View style={styles.root}>
      <CurvedHeader height={insets.top + 150} curveDepth={0}>
        <View style={[styles.header, { paddingTop: insets.top + 40 }]}>
          <Text style={styles.title} accessibilityRole="header">
            Favourites
          </Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </CurvedHeader>

      <Animated.FlatList<MealSummary>
        data={favourites}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <Animated.View exiting={FadeOut.duration(180)}>
            <SwipeableFavouriteRow
              meal={item}
              onPress={openDetails}
              onRemove={remove}
            />
          </Animated.View>
        )}
        itemLayoutAnimation={LinearTransition}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <StateView
            icon="heart"
            title="No favourites yet"
            message="Tap the heart on any recipe to save it here. Your favourites stay on this phone, even after you close the app."
            actionLabel="Browse recipes"
            actionIcon="search"
            onAction={() => navigation.navigate('Home')}
          />
        }
      />
    </View>
  );
};

const useStyles = makeStyles(({ colors, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { paddingHorizontal: spacing.lg },
    title: {
      fontFamily: fonts.display,
      fontSize: fontSize.hero - 4,
      color: colors.onPrimary,
    },
    subtitle: {
      marginTop: spacing.xxs,
      fontFamily: fonts.sans,
      fontSize: fontSize.md,
      color: colors.onPrimaryMuted,
    },
    list: {
      width: '100%',
      maxWidth: maxContentWidth + 160,
      alignSelf: 'center',
      padding: spacing.lg,
      paddingTop: spacing.xl,
      gap: spacing.md,
      flexGrow: 1,
    },
  }),
);
