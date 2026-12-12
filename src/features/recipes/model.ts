/** Raw meal object returned by TheMealDB search.php / lookup.php. */
export interface MealDbMeal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string | null;
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strYoutube: string | null;
  [key: string]: string | null | undefined;
}

/** Raw item returned by TheMealDB filter.php (only a few fields). */
export interface MealDbFilterItem {
  idMeal: string;
  strMeal: string;
  strMealThumb: string | null;
  strArea?: string | null;
}

/** What a list card (and a saved favourite) needs. */
export interface MealSummary {
  id: string;
  name: string;
  thumbnail: string | null;
  category: string | null;
  area: string | null;
}

export interface Ingredient {
  name: string;
  measure: string;
}

export interface MealDetails extends MealSummary {
  ingredients: Ingredient[];
  steps: string[];
  youtubeUrl: string | null;
}

const MAX_INGREDIENTS = 20;

const clean = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

export const toMealSummary = (meal: MealDbMeal): MealSummary => ({
  id: meal.idMeal,
  name: meal.strMeal.trim(),
  thumbnail: clean(meal.strMealThumb),
  category: clean(meal.strCategory),
  area: clean(meal.strArea),
});

export const filterItemToSummary = (
  item: MealDbFilterItem,
  category: string,
): MealSummary => ({
  id: item.idMeal,
  name: item.strMeal.trim(),
  thumbnail: clean(item.strMealThumb),
  category,
  area: clean(item.strArea),
});

/** TheMealDB stores ingredients as strIngredient1..20 / strMeasure1..20. */
export const extractIngredients = (meal: MealDbMeal): Ingredient[] => {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= MAX_INGREDIENTS; i += 1) {
    const name = clean(meal[`strIngredient${i}`]);
    if (name) {
      ingredients.push({ name, measure: clean(meal[`strMeasure${i}`]) ?? '' });
    }
  }
  return ingredients;
};

const STEP_HEADING = /^step\s*\d+\s*[:.)-]?$/i;
const STEP_PREFIX = /^(step\s*\d+\s*[:.)-]?\s*|\d+[.)]\s+)/i;

/**
 * Turns the free-text instructions into a list of steps. Removes blank lines,
 * "STEP 1" headings and "1." prefixes so the UI can number the steps itself.
 */
export const splitInstructions = (instructions: string | null): string[] =>
  (instructions ?? '')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0 && !STEP_HEADING.test(line))
    .map(line => line.replace(STEP_PREFIX, '').trim())
    .filter(line => line.length > 0);

export const toMealDetails = (meal: MealDbMeal): MealDetails => ({
  ...toMealSummary(meal),
  ingredients: extractIngredients(meal),
  steps: splitInstructions(meal.strInstructions),
  youtubeUrl: clean(meal.strYoutube),
});

/** "Chicken · Chinese", skipping any missing part. */
export const describeMeal = (meal: Pick<MealSummary, 'category' | 'area'>) =>
  [meal.category, meal.area].filter(Boolean).join(' · ');
