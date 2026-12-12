import type { MealSummary } from '../model';

export const meal = (id: string, category = 'Chicken'): MealSummary => ({
  id,
  name: `Meal ${id}`,
  thumbnail: null,
  category,
  area: 'British',
});

/** n meals with ids `${prefix}1`..`${prefix}n`. */
export const meals = (prefix: string, n: number, category?: string) =>
  Array.from({ length: n }, (_, i) => meal(`${prefix}${i + 1}`, category));
