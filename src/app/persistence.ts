import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createAsyncThunk,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';
import { z } from 'zod';
import {
  favouriteRemoved,
  favouritesHydrated,
  favouriteToggled,
} from '../features/favourites/favouritesSlice';
import { themeModeSet, themeToggled } from '../theme/themeSlice';
import type { MealSummary } from '../features/recipes/model';
import type { ThemeMode } from '../theme/tokens';

/**
 * Favourites and the theme are not secret, so they live in AsyncStorage.
 * (Auth tokens are NOT stored here; see features/auth/tokenStorage.ts.)
 */
export const STORAGE_KEYS = {
  favourites: '@bitebook/favourites/v1',
  theme: '@bitebook/theme/v1',
} as const;

const mealSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  thumbnail: z.string().nullable(),
  category: z.string().nullable(),
  area: z.string().nullable(),
});

/** Parses stored favourites, dropping the data if it is corrupt or from an old format. */
export const parseStoredFavourites = (raw: string | null): MealSummary[] => {
  if (!raw) {
    return [];
  }
  try {
    const result = z.array(mealSummarySchema).safeParse(JSON.parse(raw));
    return result.success ? result.data : [];
  } catch {
    return [];
  }
};

const parseThemeMode = (raw: string | null): ThemeMode =>
  raw === 'dark' ? 'dark' : 'light';

/** Loads saved favourites and theme into the store before the UI is shown. */
export const hydratePersistedState = createAsyncThunk(
  'persistence/hydrate',
  async (_, { dispatch }) => {
    const [favourites, theme] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.favourites).catch(() => null),
      AsyncStorage.getItem(STORAGE_KEYS.theme).catch(() => null),
    ]);
    dispatch(favouritesHydrated(parseStoredFavourites(favourites)));
    dispatch(themeModeSet(parseThemeMode(theme)));
  },
);

interface PersistedSlices {
  favourites: { items: MealSummary[] };
  theme: { mode: ThemeMode };
}

/** Writes to AsyncStorage whenever a persisted slice changes. */
export const persistenceListener = createListenerMiddleware();

persistenceListener.startListening({
  matcher: isAnyOf(favouriteToggled, favouriteRemoved),
  effect: async (_action, api) => {
    const { favourites } = api.getState() as PersistedSlices;
    await AsyncStorage.setItem(
      STORAGE_KEYS.favourites,
      JSON.stringify(favourites.items),
    ).catch(() => undefined);
  },
});

persistenceListener.startListening({
  matcher: isAnyOf(themeToggled),
  effect: async (_action, api) => {
    const { theme } = api.getState() as PersistedSlices;
    await AsyncStorage.setItem(STORAGE_KEYS.theme, theme.mode).catch(
      () => undefined,
    );
  },
});
