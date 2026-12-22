import { afterEach, describe, expect, setSystemTime, test } from 'bun:test';

import type { ModerationResult } from '../../../index.js';
import { createMemoryCache } from '../../../index.js';

const result: ModerationResult = {
  isProfane: false,
  source: null,
  matches: [],
  category: null,
  status: 'done',
};

afterEach(() => {
  setSystemTime();
});

describe('createMemoryCache', () => {
  test('хранит запись до конца ttlMs', async () => {
    const cache = createMemoryCache({ ttlMs: 1000 });

    setSystemTime(new Date(10_000));
    await cache.set('а', result);
    setSystemTime(new Date(10_999));
    expect(await cache.get('а')).toEqual(result);
    setSystemTime(new Date(11_000));
    expect(await cache.get('а')).toBeUndefined();
  });

  test('вытесняет запись, которую давно не читали', async () => {
    const cache = createMemoryCache({ maxSize: 2 });

    await cache.set('а', result);
    await cache.set('б', result);
    await cache.get('а');
    await cache.set('в', result);

    expect(await cache.get('а')).toEqual(result);
    expect(await cache.get('б')).toBeUndefined();
    expect(await cache.get('в')).toEqual(result);
  });

  test('отклоняет неверные настройки', () => {
    expect(() => createMemoryCache({ maxSize: 0 })).toThrow(TypeError);
    expect(() => createMemoryCache({ ttlMs: -1 })).toThrow(TypeError);
  });
});
