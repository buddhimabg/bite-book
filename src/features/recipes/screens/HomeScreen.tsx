import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { Button } from '../../../components/Button';
import { CurvedHeader } from '../../../components/CurvedHeader';
import { Logo } from '../../../components/Logo';
import { StateView } from '../../../components/StateView';
import type { TabScreenProps } from '../../../navigation/types';
import { makeStyles, useAppTheme } from '../../../theme/useTheme';
import { touchTarget } from '../../../theme/tokens';
import { initials } from '../../../utils/initials';
import { useDebouncedValue } from '../../../utils/useDebouncedValue';
import { useGetCategoriesQuery } from '../api/mealDbApi';
import { CategoryChips } from '../components/CategoryChips';
import { RecipeCard } from '../components/RecipeCard';
import { RecipeCardSkeleton } from '../components/RecipeCardSkeleton';
import { SearchBar } from '../components/SearchBar';
import { feedQueryChanged, loadFeedPage } from '../feedSlice';
import type { MealSummary } from '../model';

const SEARCH_DEBOUNCE_MS = 400;
const GRID_GAP = 16;
const MAX_GRID_WIDTH = 1100;
const SKELETON_KEYS = ['s1', 's2', 's3', 's4'];

export const HomeScreen = ({ navigation }: TabScreenProps<'Home'>) => {
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const user = useAppSelector(state => state.auth.user);
  const { items, status, loadMode, hasMore, query } = useAppSelector(
    state => state.feed,
  );
  const { data: categories = [] } = useGetCategoriesQuery();

  const [searchText, setSearchText] = useState(query.search);
  const [category, setCategory] = useState<string | null>(query.category);
  const debouncedSearch = useDebouncedValue(
    searchText.trim(),
    SEARCH_DEBOUNCE_MS,
  );

  // A new (debounced) search or category starts a fresh list from page 1.
  useEffect(() => {
    dispatch(feedQueryChanged({ search: debouncedSearch, category }));
    dispatch(loadFeedPage('initial'));
  }, [dispatch, debouncedSearch, category]);

  // Responsive grid: 2 columns on phones, 3 on tablets / landscape.
  const columns = width >= 720 ? 3 : 2;
  const gridWidth = Math.min(width, MAX_GRID_WIDTH) - theme.spacing.lg * 2;
  const cardWidth = (gridWidth - GRID_GAP * (columns - 1)) / columns;

  const openDetails = useCallback(
    (mealId: string) => navigation.navigate('RecipeDetails', { mealId }),
    [navigation],
  );

  const renderItem = useCallback<ListRenderItem<MealSummary>>(
    ({ item }) => (
      <RecipeCard meal={item} width={cardWidth} onPress={openDetails} />
    ),
    [cardWidth, openDetails],
  );

  const isLoading = status === 'loading';
  const isRefreshing = isLoading && loadMode === 'refresh';

  const loadMore = () => {
    if (!isLoading && status !== 'failed' && hasMore && items.length > 0) {
      dispatch(loadFeedPage('more'));
    }
  };

  const renderEmpty = () => {
    if (status === 'failed') {
      return (
        <StateView
          testID="feed-error"
          tone="danger"
          icon="cloud-off"
          title="Couldn’t load recipes"
          message="Something went wrong while reaching TheMealDB. Check your connection and try again."
          actionLabel="Try again"
          actionIcon="refresh-cw"
          onAction={() => dispatch(loadFeedPage('initial'))}
        />
      );
    }
    if (status === 'succeeded') {
      return debouncedSearch ? (
        <StateView
          testID="feed-empty"
          icon="search"
          title="No recipes found"
          message={`Nothing matches “${debouncedSearch}”. Try a different name or pick another category.`}
          actionLabel="Clear search"
          actionVariant="outline"
          onAction={() => setSearchText('')}
        />
      ) : (
        <StateView
          testID="feed-empty"
          icon="search"
          title="No recipes here yet"
          message="This category is empty right now. Pick another one to keep exploring."
          actionLabel="Show all recipes"
          actionVariant="outline"
          onAction={() => setCategory(null)}
        />
      );
    }
    return (
      <View style={styles.skeletonGrid}>
        {SKELETON_KEYS.map(key => (
          <RecipeCardSkeleton key={key} width={cardWidth} />
        ))}
      </View>
    );
  };

  const renderFooter = () => {
    if (items.length === 0) {
      return null;
    }
    if (isLoading && loadMode === 'more') {
      return (
        <View style={styles.footer} testID="loading-more">
          <View style={styles.loadingPill}>
            <ActivityIndicator color={theme.colors.primary} />
            <Text style={styles.loadingText}>Loading more recipes…</Text>
          </View>
        </View>
      );
    }
    if (status === 'failed') {
      return (
        <View style={styles.footer}>
          <Text style={styles.footerText}>Couldn’t load more recipes.</Text>
          <Button
            title="Try again"
            icon="refresh-cw"
            variant="outline"
            onPress={() => dispatch(loadFeedPage('more'))}
          />
        </View>
      );
    }
    if (!hasMore) {
      return (
        <View style={styles.footer}>
          <Text style={styles.footerText}>You’ve seen every recipe here.</Text>
        </View>
      );
    }
    return <View style={styles.footer} />;
  };

  return (
    <View style={styles.root}>
      <CurvedHeader height={insets.top + 200} curveDepth={0}>
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <View style={styles.headerRow}>
            <Logo size={30} color={theme.colors.onPrimary} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              onPress={() => navigation.navigate('Profile')}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>
                {initials(user?.firstName, user?.lastName, user?.username)}
              </Text>
            </Pressable>
          </View>
          <Text style={styles.greeting}>Hi, {user?.firstName ?? 'there'}</Text>
          <Text style={styles.title} accessibilityRole="header">
            What are we making today?
          </Text>
        </View>
      </CurvedHeader>

      <View style={styles.searchWrap}>
        <SearchBar value={searchText} onChangeText={setSearchText} />
      </View>

      <FlatList
        key={`grid-${columns}`}
        testID="recipe-list"
        data={items}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        numColumns={columns}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={[styles.list, { width: gridWidth }]}
        style={styles.listView}
        ListHeaderComponent={
          <View style={styles.chips}>
            <CategoryChips
              categories={categories}
              selected={category}
              onSelect={setCategory}
            />
          </View>
        }
        ListHeaderComponentStyle={styles.chipsBleed}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        onEndReached={loadMore}
        onEndReachedThreshold={0.6}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              dispatch(loadFeedPage('refresh'));
            }}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
            progressBackgroundColor={theme.colors.surface}
          />
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={6}
        windowSize={7}
      />
    </View>
  );
};

const useStyles = makeStyles(({ colors, radius, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: { paddingHorizontal: spacing.lg },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    avatar: {
      width: touchTarget,
      height: touchTarget,
      borderRadius: touchTarget / 2,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontFamily: fonts.sansSemiBold,
      fontSize: fontSize.md,
      color: colors.primary,
    },
    greeting: {
      marginTop: spacing.sm,
      fontFamily: fonts.sans,
      fontSize: fontSize.md,
      color: colors.onPrimaryMuted,
    },
    title: {
      marginTop: 2,
      fontFamily: fonts.display,
      fontSize: fontSize.xl + 2,
      color: colors.onPrimary,
    },
    searchWrap: {
      marginTop: -28,
      paddingHorizontal: spacing.lg,
      zIndex: 1,
    },
    listView: { flex: 1 },
    list: {
      alignSelf: 'center',
      paddingTop: spacing.md,
      gap: GRID_GAP,
    },
    columns: { gap: GRID_GAP },
    chipsBleed: { marginHorizontal: -spacing.lg },
    chips: { paddingBottom: spacing.xxs },
    skeletonGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: GRID_GAP,
    },
    footer: {
      alignItems: 'center',
      gap: spacing.sm,
      paddingTop: spacing.sm,
      paddingBottom: spacing.xxl,
      minHeight: 72,
    },
    loadingPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.sm,
      borderRadius: radius.pill,
      backgroundColor: colors.surface,
    },
    loadingText: {
      fontFamily: fonts.sansMedium,
      fontSize: fontSize.md,
      color: colors.text,
    },
    footerText: {
      fontFamily: fonts.sans,
      fontSize: fontSize.sm,
      color: colors.textMuted,
    },
  }),
);
