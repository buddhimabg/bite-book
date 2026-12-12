# BiteBook 🍲

BiteBook is a recipe discovery app built with **React Native (Expo SDK 58) + TypeScript** for IN3210 Assignment 2. You sign in, browse recipes from [TheMealDB](https://www.themealdb.com/api.php), open a recipe's details and save favourites that stay on the phone.

| | |
|---|---|
| **Index number** | 234020A |
| **Domain** (last digit `0`) | Food & Recipes, using TheMealDB |
| **Twist** (second-last digit `2`) | **Infinite scroll**: paged loading, a "loading more" indicator, pull-to-refresh and no duplicate items |
| **Bonus** | Reanimated interactions (swipe-to-remove and an animated favourite button). A persisted dark-mode toggle is also included. |

## Screenshots

> Add your own captures to `docs/screenshots/` with these file names.

| Login | Home (infinite scroll) | Details | Favourites | Twist: loading more |
|---|---|---|---|---|
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![Details](docs/screenshots/details.png) | ![Favourites](docs/screenshots/favourites.png) | ![Loading more](docs/screenshots/loading-more.png) |

## Setup

**Requirements:** Node ≥ 22.11 and the **Expo Go** app (SDK 58) on an Android or iOS phone. An Android emulator or iOS simulator also works.

```bash
npm install
npm start            # starts Expo; scan the QR code with Expo Go (Android) or the Camera app (iOS)
```

Phone and laptop must be on the same Wi-Fi. If the phone shows a connection error (common on campus or office Wi-Fi), use `npm run start:tunnel` instead. With an emulator running, press `a` in the Expo terminal (or `npm run android`).

Everything the app uses (SecureStore, Reanimated, Gesture Handler, AsyncStorage, fonts, vector icons) is included in Expo Go, so no native build is needed. For a standalone APK: `npx expo run:android` (needs Android Studio) or `eas build -p android --profile preview`.

**Demo login (DummyJSON):** `emilys` / `emilyspass`

### Web preview (optional)

```bash
npm run web          # or press `w` in the Expo terminal
```

On a laptop the app opens inside a phone frame (393×852, scaled to fit). The frame is an iframe that loads the same page again (`src/web/phoneFrame.web.js`), so the app inside sees a phone-sized window and lays out exactly as on a phone. On a real phone's browser there is no frame. Browsers have no secure storage, so `tokenStorage.web.ts` keeps the session in memory only, and a page reload signs you out. The submitted app is the Android/iOS build, which uses SecureStore.

Quality checks:

```bash
npm run lint         # ESLint, 0 errors
npm run typecheck    # tsc --noEmit
npm test             # Jest unit tests
maestro test .maestro/login-flow.yaml   # optional E2E flow
```

## Features

- **Auth:** login and registration forms validated with react-hook-form + Zod. DummyJSON `POST /auth/login` signs you in. Registration calls `POST /users/add` (simulated by DummyJSON) and then redirects to Login. Tokens live in **secure storage** (`expo-secure-store`: the iOS Keychain, and on Android values encrypted with an Android Keystore key). "Remember me" decides whether the session survives an app restart. Logout clears it.
- **Navigation:** a separate auth stack (Welcome → Login / Register) and a signed-in stack (bottom tabs Home / Favourites / Profile → Recipe Details). Every route param is typed.
- **Home:** a 2-column grid (3 on tablets) of recipe cards with image, title and category · area. It has skeleton, error-with-retry and empty states, debounced search and category chips.
- **Details:** receives only `mealId` and loads the recipe with RTK Query. Shows ingredients, numbered steps, a YouTube link and a favourite toggle.
- **Favourites:** add or remove from the cards, the details screen or the list (swipe left). Saved in AsyncStorage, so they survive restarts.
- **Profile:** the user's name and email, saved-recipe stats, a persisted dark-mode toggle and logout.
- **UI:** every colour, spacing step, radius and font comes from `src/theme/tokens.ts`. All icons are Feather. Touch targets are at least 48 dp.

## Architecture

```
src/
├── app/            store, typed hooks, persistence (AsyncStorage listener), App root
├── navigation/     typed param lists, auth stack, tabs, root switch
├── theme/          design tokens, theme slice, useAppTheme / makeStyles
├── components/     shared UI: Button, TextField, CurvedHeader, StateView, Icon…
├── utils/          initials, useDebouncedValue, confirm
├── web/            phone frame for the browser preview
├── assets/         fonts (Fraunces, Inter, Rubik Dirt)
└── features/
    ├── auth/       api/authApi.ts (DummyJSON), tokenStorage.ts (SecureStore),
    │               authSlice.ts (thunks), validation.ts (Zod), screens/
    ├── recipes/    api/ (TheMealDB client, pager, RTK Query), feedSlice.ts,
    │               model.ts (types + mappers), components/, screens/
    ├── favourites/ favouritesSlice.ts, useFavourite, swipeable row, screen
    └── profile/    ProfileScreen
```

Data flows **screen → hook/selector → Redux (slice/thunk or RTK Query) → API module**. Screens never call `fetch` directly, and API modules don't know about React. That keeps each layer testable on its own.

### State management choice

I use **Redux Toolkit** with two async tools, each where it fits best:

| Data | Tool | Why |
|---|---|---|
| Category list, recipe by id | **RTK Query** (`mealDbApi`) | Simple cacheable reads. Loading, error and refetch flags plus caching come for free. |
| Paginated feed | **`createAsyncThunk` + `feedSlice`** | TheMealDB has no pagination, so the paging state (cursor, `hasMore`, de-duplication, ignoring stale responses) is our own logic. It lives in a plain reducer that is easy to unit-test. |
| Login / restore / logout | **`createAsyncThunk` + `authSlice`** | These are workflows with side effects (secure storage plus several API calls), not cacheable reads. |
| Favourites, theme | **Slices + listener middleware** | A listener writes to AsyncStorage on each change. A hydrate thunk loads the saved data before the UI is shown. |

## How the infinite scroll works (twist)

TheMealDB has **no `page`/`limit` parameters**, so `src/features/recipes/api/pager.ts` builds pagination on top of it:

1. **"All" with no search:** walks the alphabet with `search.php?f=a`, `f=b`, … Each page is the next 10 meals. When a letter runs out the page continues into the next letter, and empty letters are skipped. The cursor is `{ letterIndex, offset }`. A letter is only downloaded when the user scrolls far enough to need it.
2. **Category or search:** fetches `filter.php?c=…` or `search.php?s=…` once and returns it in slices of 10 as the user scrolls.
3. Downloaded lists are cached per letter, category or search, so scrolling never downloads the same list twice. **Pull-to-refresh** clears that cache and reloads page 1. Failed requests are never cached, so "Try again" really retries.

`feedSlice` keeps the list:

- `FlatList.onEndReached` dispatches `loadFeedPage('more')`. The thunk's `condition` blocks it while another page is loading or when `hasMore` is false, so a fast fling can't fire duplicate requests.
- `mergeUnique` appends pages by `idMeal`, so **an item never appears twice**.
- Each response carries the query key it was made for. A late response for a search or category the user already left is ignored.
- The footer shows a **"Loading more recipes…"** pill, an inline retry if a page fails, or "You've seen every recipe here" at the end.
- Search is debounced by 400 ms (`useDebouncedValue`), and a new search or category resets the list to page 1.

## Key decisions

> ✍️ **Rewrite this section in your own words before you submit.** The assignment asks for your explanation, so use the points below as notes, not final text.

1. **RTK Query for reads, thunks for the feed and auth.** RTK Query is ideal for "fetch this thing by id" because it gives caching and loading/error flags for free. The feed needed custom pagination over an API that has none, plus de-duplication and stale-response handling. A thunk with a reducer kept that logic explicit and easy to unit-test (`feedSlice.test.ts`, `pager.test.ts`).
2. **The pager is injected through the thunk's `extraArgument`.** The store creates `createRecipePager(mealDbClient)` and passes it to thunks. Tests pass a fake pager, so the slice is tested without network calls or mocking `fetch`.
3. **Feature-based folders.** Each feature (`auth`, `recipes`, `favourites`, `profile`) owns its API calls, state, screens and tests. Shared UI lives in `components/` and design tokens in `theme/`. A feature can be read or changed without jumping across the whole project.
4. **Tokens in secure storage, everything else in AsyncStorage.** Access and refresh tokens are encrypted by the OS through `expo-secure-store` (Keychain on iOS, Keystore on Android). Favourites and the theme are not secret, so AsyncStorage is fine for them, and a Zod schema validates them when loaded so corrupt data can't crash the app. On start-up the app checks the stored token with `/auth/me` and refreshes it once if it has expired.
5. **Favourites store a summary, not just an id.** Saving `{ id, name, thumbnail, category, area }` lets the Favourites tab and the Profile stats render instantly, without a network request.

## Tests

| File | What it checks |
|---|---|
| `features/auth/__tests__/validation.test.ts` | Login and registration rules: password length, a digit, matching passwords, email and username format |
| `features/recipes/__tests__/pager.test.ts` | Pages cross letters correctly, empty letters are skipped, each list is downloaded once, end of data, category slicing, failures are not cached |
| `features/recipes/__tests__/feedSlice.test.ts` | De-duplication, `hasMore`, no parallel "more" loads, stale responses ignored, error state, refresh clears the cache |
| `features/recipes/__tests__/model.test.ts` | Ingredient extraction and instruction-step parsing from TheMealDB's raw format |
| `features/favourites/__tests__/favouritesSlice.test.ts` | Toggle, remove, hydrate, "most saved category" selector |
| `.maestro/login-flow.yaml` | E2E: login → home → open a recipe → save it as a favourite |

## APIs

- **TheMealDB** (`https://www.themealdb.com/api/json/v1/1/`) with the public test key `1`: `search.php`, `filter.php`, `lookup.php`, `list.php`.
- **DummyJSON** (`https://dummyjson.com`): `/auth/login`, `/auth/me`, `/auth/refresh`, `/users/add`.

## Credits

Fonts: Fraunces, Inter and Rubik Dirt (SIL Open Font License, via Fontsource). Icons: Feather (`@expo/vector-icons`). Recipe data and images: TheMealDB.
