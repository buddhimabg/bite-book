/**
 * DummyJSON authentication endpoints (https://dummyjson.com/docs/auth).
 * Plain functions so the auth thunks can combine them with Keychain storage.
 */
const BASE_URL = 'https://dummyjson.com';
const TOKEN_LIFETIME_MINUTES = 60;

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface NewUser {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

const request = async <T>(
  path: string,
  init: { method?: string; body?: unknown; token?: string } = {},
): Promise<T> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (init.token) {
    headers.Authorization = `Bearer ${init.token}`;
  }
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: init.method ?? 'GET',
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new ApiError('No internet connection. Please try again.', 0);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.message === 'string' ? data.message : 'Request failed';
    throw new ApiError(message, response.status);
  }
  return data as T;
};

const pickUser = (data: AuthUser): AuthUser => ({
  id: data.id,
  username: data.username,
  email: data.email,
  firstName: data.firstName,
  lastName: data.lastName,
  image: data.image,
});

export const authApi = {
  async login(username: string, password: string) {
    const data = await request<AuthUser & AuthTokens>('/auth/login', {
      method: 'POST',
      body: { username, password, expiresInMins: TOKEN_LIFETIME_MINUTES },
    });
    const tokens: AuthTokens = {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    };
    return { user: pickUser(data), tokens };
  },

  async me(accessToken: string) {
    return pickUser(
      await request<AuthUser>('/auth/me', { token: accessToken }),
    );
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const data = await request<AuthTokens>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken, expiresInMins: TOKEN_LIFETIME_MINUTES },
    });
    return { accessToken: data.accessToken, refreshToken: data.refreshToken };
  },

  /** DummyJSON simulates this: it answers with the new user but does not save it. */
  async addUser(user: NewUser) {
    return pickUser(
      await request<AuthUser>('/users/add', { method: 'POST', body: user }),
    );
  },
};
