import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { FeedQuery, PageCursor, RecipePager } from './api/pager';
import type { MealSummary } from './model';

/** initial = first page of a new query, more = next page, refresh = pull-to-refresh. */
export type LoadMode = 'initial' | 'more' | 'refresh';
export type FeedStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface FeedState {
  query: FeedQuery;
  items: MealSummary[];
  nextCursor: PageCursor | null;
  hasMore: boolean;
  status: FeedStatus;
  /** Which kind of load is running or failed, so the UI shows the right indicator. */
  loadMode: LoadMode | null;
  error: string | null;
}

export const initialFeedState: FeedState = {
  query: { search: '', category: null },
  items: [],
  nextCursor: null,
  hasMore: true,
  status: 'idle',
  loadMode: null,
  error: null,
};

export const queryKey = (query: FeedQuery) =>
  `${query.category ?? '*'}|${query.search.trim().toLowerCase()}`;

/**
 * Appends a page without duplicates. Keeps the first occurrence so an item
 * never jumps position when a later page repeats it.
 */
export const mergeUnique = (
  existing: MealSummary[],
  incoming: MealSummary[],
): MealSummary[] => {
  const seen = new Set(existing.map(meal => meal.id));
  const merged = [...existing];
  for (const meal of incoming) {
    if (!seen.has(meal.id)) {
      seen.add(meal.id);
      merged.push(meal);
    }
  }
  return merged;
};

/** Injected through the thunk middleware's extraArgument (see app/store.ts). */
export interface ThunkExtra {
  pager: RecipePager;
}

export interface PageLoaded {
  key: string;
  mode: LoadMode;
  items: MealSummary[];
  nextCursor: PageCursor | null;
}

export interface PageFailed {
  key: string;
  message: string;
}

export const loadFeedPage = createAsyncThunk<
  PageLoaded,
  LoadMode,
  { state: { feed: FeedState }; extra: ThunkExtra; rejectValue: PageFailed }
>(
  'feed/loadPage',
  async (mode, { getState, extra, rejectWithValue }) => {
    const { query, nextCursor } = getState().feed;
    const key = queryKey(query);
    if (mode === 'refresh') {
      extra.pager.clear();
    }
    try {
      const cursor = mode === 'more' ? nextCursor : null;
      const page = await extra.pager.loadPage(query, cursor);
      return { key, mode, ...page };
    } catch (error) {
      return rejectWithValue({
        key,
        message:
          error instanceof Error ? error.message : 'Something went wrong',
      });
    }
  },
  {
    // onEndReached can fire several times in a row; only one "more" runs at a time.
    condition: (mode, { getState }) => {
      const { status, hasMore } = getState().feed;
      if (mode === 'more') {
        return status !== 'loading' && hasMore;
      }
      return true;
    },
  },
);

const feedSlice = createSlice({
  name: 'feed',
  initialState: initialFeedState,
  reducers: {
    /** Starts a fresh list for new search text or a new category. */
    feedQueryChanged(state, action: PayloadAction<FeedQuery>) {
      state.query = action.payload;
      state.items = [];
      state.nextCursor = null;
      state.hasMore = true;
      state.status = 'idle';
      state.loadMode = null;
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loadFeedPage.pending, (state, action) => {
        state.status = 'loading';
        state.loadMode = action.meta.arg;
        state.error = null;
      })
      .addCase(loadFeedPage.fulfilled, (state, action) => {
        // Ignore a slow response for a search/category the user already left.
        if (action.payload.key !== queryKey(state.query)) {
          return;
        }
        const { mode, items, nextCursor } = action.payload;
        state.items =
          mode === 'more'
            ? mergeUnique(state.items, items)
            : mergeUnique([], items);
        state.nextCursor = nextCursor;
        state.hasMore = nextCursor !== null;
        state.status = 'succeeded';
        state.loadMode = null;
      })
      .addCase(loadFeedPage.rejected, (state, action) => {
        if (action.payload && action.payload.key !== queryKey(state.query)) {
          return;
        }
        state.status = 'failed';
        state.loadMode = action.meta.arg;
        state.error =
          action.payload?.message ?? action.error.message ?? 'Request failed';
      });
  },
});

export const { feedQueryChanged } = feedSlice.actions;
export default feedSlice.reducer;
