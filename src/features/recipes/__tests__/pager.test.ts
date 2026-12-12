import type { MealDbClient } from '../api/mealDbClient';
import { createRecipePager, LETTERS } from '../api/pager';
import { meal, meals } from './testUtils';

const ALL = { search: '', category: null };

const fakeClient = (
  byLetter: Record<string, number>,
): jest.Mocked<MealDbClient> => ({
  searchByFirstLetter: jest.fn(async (letter: string) =>
    meals(letter, byLetter[letter] ?? 0),
  ),
  searchByName: jest.fn(async (_query: string) => [
    meal('s1', 'Chicken'),
    meal('s2', 'Beef'),
    meal('s3', 'Chicken'),
  ]),
  filterByCategory: jest.fn(async (category: string) =>
    meals('c', 25, category),
  ),
});

describe('createRecipePager', () => {
  it('fills a page across letters and skips letters with no meals', async () => {
    const client = fakeClient({ a: 3, c: 4, d: 10 }); // "b" has no meals
    const pager = createRecipePager(client, 5);

    const page = await pager.loadPage(ALL, null);

    expect(page.items.map(m => m.id)).toEqual(['a1', 'a2', 'a3', 'c1', 'c2']);
    // Continues inside letter "c" (index 2) at offset 2.
    expect(page.nextCursor).toEqual({ letterIndex: 2, offset: 2 });
  });

  it('continues exactly where the previous page stopped, without repeats', async () => {
    const client = fakeClient({ a: 3, c: 4, d: 10 });
    const pager = createRecipePager(client, 5);

    const first = await pager.loadPage(ALL, null);
    const second = await pager.loadPage(ALL, first.nextCursor);

    expect(second.items.map(m => m.id)).toEqual(['c3', 'c4', 'd1', 'd2', 'd3']);
    const ids = [...first.items, ...second.items].map(m => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('downloads each letter only once while paging through it', async () => {
    const client = fakeClient({ a: 30 });
    const pager = createRecipePager(client, 10);

    let cursor = (await pager.loadPage(ALL, null)).nextCursor;
    cursor = (await pager.loadPage(ALL, cursor)).nextCursor;
    await pager.loadPage(ALL, cursor);

    expect(client.searchByFirstLetter).toHaveBeenCalledWith('a');
    expect(
      client.searchByFirstLetter.mock.calls.filter(([l]) => l === 'a'),
    ).toHaveLength(1);
  });

  it('reports the end of the alphabet with a null cursor', async () => {
    const client = fakeClient({ z: 2 });
    const pager = createRecipePager(client, 10);

    const page = await pager.loadPage(ALL, {
      letterIndex: LETTERS.length - 1,
      offset: 0,
    });

    expect(page.items).toHaveLength(2);
    expect(page.nextCursor).toBeNull();
  });

  it('slices a category list into pages', async () => {
    const client = fakeClient({});
    const pager = createRecipePager(client, 10);
    const query = { search: '', category: 'Beef' };

    const p1 = await pager.loadPage(query, null);
    const p2 = await pager.loadPage(query, p1.nextCursor);
    const p3 = await pager.loadPage(query, p2.nextCursor);

    expect([p1, p2, p3].map(p => p.items.length)).toEqual([10, 10, 5]);
    expect(p3.nextCursor).toBeNull();
    expect(client.filterByCategory).toHaveBeenCalledTimes(1);
  });

  it('filters search results by the selected category', async () => {
    const pager = createRecipePager(fakeClient({}), 10);

    const page = await pager.loadPage(
      { search: 'rice', category: 'Chicken' },
      null,
    );

    expect(page.items.map(m => m.id)).toEqual(['s1', 's3']);
  });

  it('does not cache a failed request, so retry fetches again', async () => {
    const client = fakeClient({ a: 3 });
    client.searchByFirstLetter.mockRejectedValueOnce(new Error('offline'));
    const pager = createRecipePager(client, 3);

    await expect(pager.loadPage(ALL, null)).rejects.toThrow('offline');
    const retry = await pager.loadPage(ALL, null);

    expect(retry.items).toHaveLength(3);
  });
});
