import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import type { MealSummary } from '../recipes/model';
import { favouriteToggled, selectIsFavourite } from './favouritesSlice';

/** Whether a meal is saved, plus a toggle. Used by cards, the details screen and the list. */
export const useFavourite = (meal: MealSummary | null | undefined) => {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(state =>
    meal ? selectIsFavourite(state, meal.id) : false,
  );
  const toggle = useCallback(() => {
    if (meal) {
      dispatch(favouriteToggled(meal));
    }
  }, [dispatch, meal]);
  return { isFavourite, toggle };
};
