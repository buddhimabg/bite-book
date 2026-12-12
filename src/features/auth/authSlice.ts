import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ApiError, authApi, AuthUser, NewUser } from './api/authApi';
import { tokenStorage } from './tokenStorage';

export type AuthStatus = 'restoring' | 'authenticated' | 'unauthenticated';

export interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
}

const initialState: AuthState = { status: 'restoring', user: null };

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong';

/**
 * Runs on app start: if the Keychain holds tokens, check them with /auth/me.
 * An expired access token is refreshed once; if that fails the session is cleared.
 */
export const restoreSession = createAsyncThunk<AuthUser | null>(
  'auth/restoreSession',
  async () => {
    const tokens = await tokenStorage.load().catch(() => null);
    if (!tokens) {
      return null;
    }
    try {
      return await authApi.me(tokens.accessToken);
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) {
        return null;
      }
    }
    try {
      const refreshed = await authApi.refresh(tokens.refreshToken);
      await tokenStorage.save(refreshed);
      return await authApi.me(refreshed.accessToken);
    } catch {
      await tokenStorage.clear();
      return null;
    }
  },
);

export const signIn = createAsyncThunk<
  AuthUser,
  { username: string; password: string; rememberMe: boolean },
  { rejectValue: string }
>('auth/signIn', async (input, { rejectWithValue }) => {
  try {
    const { user, tokens } = await authApi.login(
      input.username.trim(),
      input.password,
    );
    if (input.rememberMe) {
      await tokenStorage.save(tokens);
    } else {
      // Session lives only in memory; make sure no older session is restored.
      await tokenStorage.clear();
    }
    return user;
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const registerAccount = createAsyncThunk<
  AuthUser,
  NewUser,
  { rejectValue: string }
>('auth/register', async (input, { rejectWithValue }) => {
  try {
    return await authApi.addUser(input);
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const signOut = createAsyncThunk('auth/signOut', async () => {
  await tokenStorage.clear();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = action.payload ? 'authenticated' : 'unauthenticated';
      })
      .addCase(restoreSession.rejected, state => {
        state.user = null;
        state.status = 'unauthenticated';
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'authenticated';
      })
      // Log out locally even if the Keychain call fails.
      .addCase(signOut.fulfilled, state => {
        state.user = null;
        state.status = 'unauthenticated';
      })
      .addCase(signOut.rejected, state => {
        state.user = null;
        state.status = 'unauthenticated';
      });
  },
});

export default authSlice.reducer;
