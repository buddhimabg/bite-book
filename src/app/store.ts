import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import favouritesReducer from '../features/favourites/favouritesSlice';
import { mealDbApi } from '../features/recipes/api/mealDbApi';
import { mealDbClient } from '../features/recipes/api/mealDbClient';
import { createRecipePager } from '../features/recipes/api/pager';
import feedReducer, { ThunkExtra } from '../features/recipes/feedSlice';
import themeReducer from '../theme/themeSlice';
import { persistenceListener } from './persistence';

const thunkExtra: ThunkExtra = { pager: createRecipePager(mealDbClient) };

export const store = configureStore({
  reducer: {
    auth: authReducer,
    feed: feedReducer,
    favourites: favouritesReducer,
    theme: themeReducer,
    [mealDbApi.reducerPath]: mealDbApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({ thunk: { extraArgument: thunkExtra } })
      .prepend(persistenceListener.middleware)
      .concat(mealDbApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
