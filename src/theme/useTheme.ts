import { useMemo } from 'react';
import { useAppSelector } from '../app/hooks';
import { buildTheme, Theme } from './tokens';

export const useAppTheme = (): Theme => {
  const mode = useAppSelector(state => state.theme.mode);
  return useMemo(() => buildTheme(mode), [mode]);
};

/**
 * Creates a hook that builds a StyleSheet from the current theme and memoises it,
 * so components re-style only when the theme changes.
 */
export const makeStyles =
  <T>(factory: (theme: Theme) => T) =>
  (): T => {
    const theme = useAppTheme();
    return useMemo(() => factory(theme), [theme]);
  };
