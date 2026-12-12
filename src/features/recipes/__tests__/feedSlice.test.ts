import { configureStore } from '@reduxjs/toolkit';
import type { RecipePager } from '../api/pager';
import feedReducer, {
  feedQueryChanged,
  initialFeedState,
  loadFeedPage,
  mergeUnique,
} from '../feedSlice';
import { meal, meals } from './testUtils';

const makeStore = (pager: RecipePager) =>
  configureStore({
    reducer: { feed: feedReducer },
    middleware: getDefault =>
      getDefault({ thunk: { extraArgument: { pager } } }),
  });

describe('mergeUnique', () => {
  it('appends new meals and drops ones already in the list', () => {
    const merged = mergeUnique(
      [meal('1'), meal('2')],
      [meal('2'), meal('3'), meal('3')],
    );
    expect(merged.map(m => m.id)).toEqual(['1', '2', '3']);
  });
});

describe('feed slice', () => {
  it('resets the list when the query changes', () => {
    const state = feedReducer(
      { ...initialFeedState, items: meals('a', 3), hasMore: false },
      feedQueryChanged({ search: 'rice', category: null }),
    );
    expect(state.items).toEqual([]);
    expect(state.hasMore).toBe(true);
    expect(state.query.search).toBe('rice');
  });

  it('appends pages without duplicates and stops at the last page', async () => {
    const pager: RecipePager = {
      clear: jest.fn(),
      loadPage: jest
        .fn()
        .mockResolvedValueOnce({
          items: meals('m', 3),
          nextCursor: { letterIndex: 0, offset: 3 },
        })
        // The API repeats m3 on the next page; it must not show up twice.
        .mockResolvedValueOnce({
          items: [meal('m3'), meal('m4')],
          nextCursor: null,
        }),
    };
    const store = makeStore(pager);

    await store.dispatch(loadFeedPage('initial'));
    await store.dispatch(loadFeedPage('more'));

    const { feed } = store.getState();
    expect(feed.items.map(m => m.id)).toEqual(['m1', 'm2', 'm3', 'm4']);
    expect(feed.hasMore).toBe(false);
    expect(feed.status).toBe('succeeded');
  });

  it('does not request another page while one is loading', async () => {
    let resolve: (value: unknown) => void = () => {};
    const pager: RecipePager = {
      clear: jest.fn(),
      loadPage: jest.fn(
        () =>
          new Promise(r => {
            resolve = r;
          }) as never,
      ),
    };
    const store = makeStore(pager);

    const first = store.dispatch(loadFeedPage('more'));
    store.dispatch(loadFeedPage('more'));
    store.dispatch(loadFeedPage('more'));
    resolve({ items: [], nextCursor: null });
    await first;

    expect(pager.loadPage).toHaveBeenCalledTimes(1);
  });

  it('ignores a late response for a query the user already left', async () => {
    let resolveOld: (value: unknown) => void = () => {};
    const pager: RecipePager = {
      clear: jest.fn(),
      loadPage: jest
        .fn()
        .mockImplementationOnce(
          () =>
            new Promise(r => {
              resolveOld = r;
            }),
        )
        .mockResolvedValueOnce({ items: [meal('beef1')], nextCursor: null }),
    };
    const store = makeStore(pager);

    const old = store.dispatch(loadFeedPage('initial')); // "All"
    store.dispatch(feedQueryChanged({ search: '', category: 'Beef' }));
    await store.dispatch(loadFeedPage('initial'));
    resolveOld({ items: [meal('stale')], nextCursor: null });
    await old;

    expect(store.getState().feed.items.map(m => m.id)).toEqual(['beef1']);
  });

  it('stores an error message so the screen can offer a retry', async () => {
    const pager: RecipePager = {
      clear: jest.fn(),
      loadPage: jest
        .fn()
        .mockRejectedValue(new Error('Network request failed')),
    };
    const store = makeStore(pager);

    await store.dispatch(loadFeedPage('initial'));

    expect(store.getState().feed.status).toBe('failed');
    expect(store.getState().feed.error).toBe('Network request failed');
  });

  it('clears the pager cache on pull-to-refresh and replaces the list', async () => {
    const pager: RecipePager = {
      clear: jest.fn(),
      loadPage: jest
        .fn()
        .mockResolvedValue({ items: [meal('fresh')], nextCursor: null }),
    };
    const store = makeStore(pager);

    await store.dispatch(loadFeedPage('refresh'));

    expect(pager.clear).toHaveBeenCalledTimes(1);
    expect(store.getState().feed.items.map(m => m.id)).toEqual(['fresh']);
  });
});
