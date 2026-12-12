import { MEALDB_BASE_URL } from './config';
import {
  filterItemToSummary,
  MealDbFilterItem,
  MealDbMeal,
  MealSummary,
  toMealSummary,
} from '../model';

/** Minimal client used by the paginated feed. An interface so tests can fake it. */
export interface MealDbClient {
  searchByFirstLetter(letter: string): Promise<MealSummary[]>;
  searchByName(query: string): Promise<MealSummary[]>;
  filterByCategory(category: string): Promise<MealSummary[]>;
}

const getJson = async <T>(path: string): Promise<T> => {
  const response = await fetch(`${MEALDB_BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`TheMealDB request failed (${response.status})`);
  }
  return (await response.json()) as T;
};

/** TheMealDB answers "no results" with { meals: null } instead of []. */
type MealsResponse<T> = { meals: T[] | null };

export const mealDbClient: MealDbClient = {
  async searchByFirstLetter(letter) {
    const data = await getJson<MealsResponse<MealDbMeal>>(
      `search.php?f=${encodeURIComponent(letter)}`,
    );
    return (data.meals ?? []).map(toMealSummary);
  },
  async searchByName(query) {
    const data = await getJson<MealsResponse<MealDbMeal>>(
      `search.php?s=${encodeURIComponent(query)}`,
    );
    return (data.meals ?? []).map(toMealSummary);
  },
  async filterByCategory(category) {
    const data = await getJson<MealsResponse<MealDbFilterItem>>(
      `filter.php?c=${encodeURIComponent(category)}`,
    );
    return (data.meals ?? []).map(item => filterItemToSummary(item, category));
  },
};
