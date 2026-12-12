import { createSelector, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { MealSummary } from '../recipes/model';

export interface FavouritesState {
  /** Newest first. Whole summaries are stored so the tab works without a network call. */
  items: MealSummary[];
}

export const initialFavouritesState: FavouritesState = { items: [] };

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: initialFavouritesState,
  reducers: {
    /** Replaces the list with what was saved on the device. */
    favouritesHydrated(state, action: PayloadAction<MealSummary[]>) {
      state.items = action.payload;
    },
    favouriteToggled(state, action: PayloadAction<MealSummary>) {
      const index = state.items.findIndex(m => m.id === action.payload.id);
      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.unshift(action.payload);
      }
    },
    favouriteRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter(m => m.id !== action.payload);
    },
  },
});

export const { favouritesHydrated, favouriteToggled, favouriteRemoved } =
  favouritesSlice.actions;
export default favouritesSlice.reducer;

type WithFavourites = { favourites: FavouritesState };

export const selectFavourites = (state: WithFavourites) =>
  state.favourites.items;

export const selectFavouriteIds = createSelector(
  selectFavourites,
  items => new Set(items.map(m => m.id)),
);

export const selectIsFavourite = (state: WithFavourites, id: string) =>
  selectFavouriteIds(state).has(id);

/** The category saved most often; ties go to the one saved most recently. */
export const selectMostSavedCategory = createSelector(
  selectFavourites,
  items => {
    const counts = new Map<string, number>();
    for (const meal of items) {
      if (meal.category) {
        counts.set(meal.category, (counts.get(meal.category) ?? 0) + 1);
      }
    }
    let best: string | null = null;
    let bestCount = 0;
    counts.forEach((count, category) => {
      if (count > bestCount) {
        best = category;
        bestCount = count;
      }
    });
    return best;
  },
);
