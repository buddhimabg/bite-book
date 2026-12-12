import type { MealDbClient } from './mealDbClient';
import type { MealSummary } from '../model';

/**
 * TheMealDB has no page/limit parameters, so the app pages through it itself:
 *
 * - "All" with no search: walks the alphabet with search.php?f=<letter>. A page
 *   is the next PAGE_SIZE meals, continuing into the next letter when one runs
 *   out. A letter is only downloaded when the user scrolls far enough to need it.
 * - Category and/or search: fetches the matching list once, then hands it out
 *   in PAGE_SIZE slices as the user scrolls.
 *
 * Downloaded lists are cached per letter/category/search until clear() is
 * called (pull-to-refresh), so scrolling never downloads the same list twice.
 */
export const PAGE_SIZE = 10;
export const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

export interface FeedQuery {
  search: string;
  /** null means "All". */
  category: string | null;
}

/** Where the next page starts. letterIndex is only used in alphabet mode. */
export interface PageCursor {
  letterIndex: number;
  offset: number;
}

export interface FeedPage {
  items: MealSummary[];
  /** null when there is nothing more to load. */
  nextCursor: PageCursor | null;
}

export interface RecipePager {
  loadPage(query: FeedQuery, cursor: PageCursor | null): Promise<FeedPage>;
  clear(): void;
}

export const START_CURSOR: PageCursor = { letterIndex: 0, offset: 0 };

export const createRecipePager = (
  client: MealDbClient,
  pageSize: number = PAGE_SIZE,
): RecipePager => {
  const cache = new Map<string, Promise<MealSummary[]>>();

  const cached = (key: string, load: () => Promise<MealSummary[]>) => {
    let list = cache.get(key);
    if (!list) {
      list = load();
      cache.set(key, list);
      // Never keep a failed request, so "Try again" really re-fetches.
      list.catch(() => cache.delete(key));
    }
    return list;
  };

  const loadAlphabetPage = async (cursor: PageCursor): Promise<FeedPage> => {
    const items: MealSummary[] = [];
    let { letterIndex, offset } = cursor;

    while (items.length < pageSize && letterIndex < LETTERS.length) {
      const letter = LETTERS[letterIndex];
      const meals = await cached(`letter:${letter}`, () =>
        client.searchByFirstLetter(letter),
      );
      const slice = meals.slice(offset, offset + (pageSize - items.length));
      items.push(...slice);
      offset += slice.length;
      if (offset >= meals.length) {
        letterIndex += 1;
        offset = 0;
      }
    }

    return {
      items,
      nextCursor: letterIndex < LETTERS.length ? { letterIndex, offset } : null,
    };
  };

  const loadListPage = async (
    query: FeedQuery,
    cursor: PageCursor,
  ): Promise<FeedPage> => {
    const search = query.search.trim().toLowerCase();
    const { category } = query;

    let meals: MealSummary[];
    if (search) {
      const results = await cached(`search:${search}`, () =>
        client.searchByName(search),
      );
      meals = category
        ? results.filter(meal => meal.category === category)
        : results;
    } else {
      meals = await cached(`category:${category}`, () =>
        client.filterByCategory(category ?? ''),
      );
    }

    const end = cursor.offset + pageSize;
    return {
      items: meals.slice(cursor.offset, end),
      nextCursor: end < meals.length ? { letterIndex: 0, offset: end } : null,
    };
  };

  return {
    loadPage(query, cursor) {
      const start = cursor ?? START_CURSOR;
      const isAlphabet = !query.search.trim() && !query.category;
      return isAlphabet ? loadAlphabetPage(start) : loadListPage(query, start);
    },
    clear() {
      cache.clear();
    },
  };
};
