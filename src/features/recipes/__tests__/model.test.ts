import {
  describeMeal,
  extractIngredients,
  MealDbMeal,
  splitInstructions,
  toMealDetails,
} from '../model';

const rawMeal: MealDbMeal = {
  idMeal: '53367',
  strMeal: ' Chicken Fried Rice ',
  strMealThumb: 'https://www.themealdb.com/images/media/meals/x.jpg',
  strCategory: 'Chicken',
  strArea: 'Chinese',
  strInstructions: 'STEP 1\r\nCook the rice.\r\n\r\nstep 2\r\nFry the chicken.',
  strYoutube: '',
  strIngredient1: 'Rice',
  strMeasure1: '2 cups',
  strIngredient2: 'Chicken',
  strMeasure2: ' 200 g ',
  strIngredient3: '',
  strMeasure3: '',
  strIngredient4: null,
  strMeasure4: null,
  strIngredient5: 'Salt',
  strMeasure5: null,
};

describe('extractIngredients', () => {
  it('pairs ingredients with measures and skips empty slots', () => {
    expect(extractIngredients(rawMeal)).toEqual([
      { name: 'Rice', measure: '2 cups' },
      { name: 'Chicken', measure: '200 g' },
      { name: 'Salt', measure: '' },
    ]);
  });
});

describe('splitInstructions', () => {
  it('drops blank lines and "STEP n" headings', () => {
    expect(splitInstructions(rawMeal.strInstructions)).toEqual([
      'Cook the rice.',
      'Fry the chicken.',
    ]);
  });

  it('strips numbered prefixes but keeps quantities', () => {
    expect(
      splitInstructions(
        '1. Preheat the oven.\n2) Add 2 cups of stock.\n3 eggs, beaten',
      ),
    ).toEqual(['Preheat the oven.', 'Add 2 cups of stock.', '3 eggs, beaten']);
  });

  it('returns no steps for missing instructions', () => {
    expect(splitInstructions(null)).toEqual([]);
  });
});

describe('toMealDetails', () => {
  it('trims the name and treats an empty YouTube link as missing', () => {
    const details = toMealDetails(rawMeal);
    expect(details.name).toBe('Chicken Fried Rice');
    expect(details.youtubeUrl).toBeNull();
    expect(describeMeal(details)).toBe('Chicken · Chinese');
  });
});
