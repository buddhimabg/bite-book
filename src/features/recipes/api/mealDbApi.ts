import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { MEALDB_BASE_URL } from './config';
import { MealDbMeal, MealDetails, toMealDetails } from '../model';

/** Categories shown first in the chip row, matching the design. */
const FEATURED_CATEGORIES = ['Chicken', 'Beef', 'Seafood', 'Vegetarian'];

export const sortCategories = (categories: string[]): string[] => {
  const featured = FEATURED_CATEGORIES.filter(c => categories.includes(c));
  const rest = categories
    .filter(c => !FEATURED_CATEGORIES.includes(c))
    .sort((a, b) => a.localeCompare(b));
  return [...featured, ...rest];
};

/**
 * RTK Query handles the simple, cacheable reads: the category list and one
 * recipe by id. It caches results and de-duplicates requests for us.
 */
export const mealDbApi = createApi({
  reducerPath: 'mealDbApi',
  baseQuery: fetchBaseQuery({ baseUrl: MEALDB_BASE_URL }),
  keepUnusedDataFor: 300,
  endpoints: build => ({
    getCategories: build.query<string[], void>({
      query: () => 'list.php?c=list',
      transformResponse: (response: {
        meals: { strCategory: string }[] | null;
      }) => sortCategories((response.meals ?? []).map(m => m.strCategory)),
    }),
    getMealById: build.query<MealDetails | null, string>({
      query: id => `lookup.php?i=${encodeURIComponent(id)}`,
      transformResponse: (response: { meals: MealDbMeal[] | null }) => {
        const meal = response.meals?.[0];
        return meal ? toMealDetails(meal) : null;
      },
    }),
  }),
});

export const { useGetCategoriesQuery, useGetMealByIdQuery } = mealDbApi;
