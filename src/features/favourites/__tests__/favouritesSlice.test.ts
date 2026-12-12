import favouritesReducer, {
  favouriteRemoved,
  favouritesHydrated,
  favouriteToggled,
  initialFavouritesState,
  selectIsFavourite,
  selectMostSavedCategory,
} from '../favouritesSlice';
import type { MealSummary } from '../../recipes/model';

const meal = (
  id: string,
  category: string | null = 'Chicken',
): MealSummary => ({
  id,
  name: `Meal ${id}`,
  thumbnail: null,
  category,
  area: null,
});

const withItems = (items: MealSummary[]) => ({ favourites: { items } });

describe('favourites slice', () => {
  it('adds a meal to the top of the list when toggled on', () => {
    let state = favouritesReducer(
      initialFavouritesState,
      favouriteToggled(meal('1')),
    );
    state = favouritesReducer(state, favouriteToggled(meal('2')));
    expect(state.items.map(m => m.id)).toEqual(['2', '1']);
  });

  it('removes the meal when toggled a second time', () => {
    let state = favouritesReducer(
      initialFavouritesState,
      favouriteToggled(meal('1')),
    );
    state = favouritesReducer(state, favouriteToggled(meal('1')));
    expect(state.items).toEqual([]);
  });

  it('removes by id (swipe to remove)', () => {
    const state = favouritesReducer(
      { items: [meal('1'), meal('2')] },
      favouriteRemoved('1'),
    );
    expect(state.items.map(m => m.id)).toEqual(['2']);
  });

  it('replaces the list with the saved one on hydrate', () => {
    const state = favouritesReducer(
      { items: [meal('old')] },
      favouritesHydrated([meal('a'), meal('b')]),
    );
    expect(state.items.map(m => m.id)).toEqual(['a', 'b']);
  });
});

describe('favourites selectors', () => {
  it('knows whether a meal is saved', () => {
    const state = withItems([meal('1')]);
    expect(selectIsFavourite(state, '1')).toBe(true);
    expect(selectIsFavourite(state, '2')).toBe(false);
  });

  it('finds the most saved category', () => {
    const state = withItems([
      meal('1', 'Beef'),
      meal('2', 'Chicken'),
      meal('3', 'Chicken'),
      meal('4', null),
    ]);
    expect(selectMostSavedCategory(state)).toBe('Chicken');
  });

  it('returns null when nothing is saved', () => {
    expect(selectMostSavedCategory(withItems([]))).toBeNull();
  });
});
