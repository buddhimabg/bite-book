# AI usage

> ✍️ This file must describe **your** experience. Edit every section before you submit, and make sure the "corrections" section describes a change **you** made and why.

## Tools used

- **Claude (Claude Code)**: generated the project scaffold, the first version of most screens and slices, the tests and the README draft from my UI designs and the assignment brief.

## What I used AI for

- Setting up the Expo project and choosing libraries (React Navigation, Redux Toolkit, expo-secure-store, Reanimated, react-hook-form + Zod).
- Checking TheMealDB endpoints and designing a pagination strategy, because the API has no `page`/`limit` parameters.
- Turning my design screenshots into themed components (curved headers, cards, chips, empty and error states).
- Writing the first versions of the Jest unit tests.
- Drafting the README.

## Cases where the AI output was corrected or changed

<!-- Replace these with your own examples. Each one should say what the AI produced,
     what was wrong or not good enough, what you changed, and why. -->

1. **Retry for "load more" could never run.** The first version of the `loadFeedPage` thunk's `condition` also blocked `'more'` whenever `error` was set. That stopped `onEndReached` from retrying in a loop, but it also blocked the footer's "Try again" button, so a failed page could never be retried. The fix moved the "don't auto-retry after an error" check into `HomeScreen` (`loadMore` skips when `status === 'failed'`). The thunk now only guards against parallel requests.
2. **Jest could not run the Redux tests.** The default React Native Jest preset doesn't transform `immer`'s ES module build, which Redux Toolkit pulls in. `transformIgnorePatterns` in `jest.config.js` was changed to include `@reduxjs`, `immer`, `reselect` and `redux`.
3. **Header height on the details screen.** A fixed header height let long recipe names (for example, "Acaraje black-eyed pea fritters with shrimp filling") overlap the round photo. It was changed to measure the title block with `onLayout` and size the curved header from that.
4. _(Add a change you made yourself here.)_

## How I checked the code

- Ran `npm run lint`, `npm run typecheck` and `npm test` after each feature.
- Tested on an Android emulator: login, infinite scroll, pull-to-refresh, search with no results, airplane mode for the error state, adding favourites, restarting the app, swipe-to-remove, dark mode and logout.
