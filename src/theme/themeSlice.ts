import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode } from './tokens';

export interface ThemeState {
  mode: ThemeMode;
}

const initialState: ThemeState = { mode: 'light' };

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    themeModeSet(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
    themeToggled(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
    },
  },
});

export const { themeModeSet, themeToggled } = themeSlice.actions;
export default themeSlice.reducer;
