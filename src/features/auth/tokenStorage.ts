import * as SecureStore from 'expo-secure-store';
import type { AuthTokens } from './api/authApi';

/**
 * Tokens are kept in secure storage, never in AsyncStorage. expo-secure-store
 * writes to the iOS Keychain, and on Android encrypts the value with a key held
 * in the Android Keystore.
 */
const KEY = 'bitebook.session';

const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export const tokenStorage = {
  async save(tokens: AuthTokens): Promise<void> {
    await SecureStore.setItemAsync(KEY, JSON.stringify(tokens), options);
  },

  async load(): Promise<AuthTokens | null> {
    const stored = await SecureStore.getItemAsync(KEY, options);
    if (!stored) {
      return null;
    }
    try {
      const parsed = JSON.parse(stored) as Partial<AuthTokens>;
      return parsed.accessToken && parsed.refreshToken
        ? { accessToken: parsed.accessToken, refreshToken: parsed.refreshToken }
        : null;
    } catch {
      return null;
    }
  },

  async clear(): Promise<void> {
    await SecureStore.deleteItemAsync(KEY, options);
  },
};
