import type { AuthTokens } from './api/authApi';

/**
 * WEB PREVIEW ONLY. Browsers have no Keychain/Keystore, so in the web build the
 * tokens are kept in memory for the current tab and are never written to disk
 * (localStorage would be readable by any script on the page). The Android/iOS
 * app uses tokenStorage.ts, which stores them in the Keychain.
 *
 * Metro picks this file over tokenStorage.ts for the web build because of the
 * `.web.ts` extension; the Android/iOS bundles never include it.
 */
let memoryTokens: AuthTokens | null = null;

export const tokenStorage = {
  async save(tokens: AuthTokens): Promise<void> {
    memoryTokens = tokens;
  },

  async load(): Promise<AuthTokens | null> {
    return memoryTokens;
  },

  async clear(): Promise<void> {
    memoryTokens = null;
  },
};
