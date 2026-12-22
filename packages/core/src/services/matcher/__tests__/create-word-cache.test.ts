import { describe, expect, mock, test } from 'bun:test';

import {
  MAX_CACHED_WORD_LENGTH,
  MAX_CACHED_WORDS,
} from '../../../constants/index.js';
import type { ProfanityLevel } from '../../../models/index.js';
import { createWordCache } from '../create-word-cache.js';

const createMatch = () =>
  mock((word: string): ProfanityLevel | undefined =>
    word === 'дурак' ? 'mild' : undefined,
  );

describe('createWordCache', () => {
  test('проверяет плохое и чистое слово один раз', () => {
    const match = createMatch();
    const cached = createWordCache(match);

    expect([cached('дурак'), cached('дурак')]).toEqual(['mild', 'mild']);
    expect([cached('корт'), cached('корт')]).toEqual([undefined, undefined]);
    expect(match).toHaveBeenCalledTimes(2);
  });

  test('не хранит слишком длинные слова', () => {
    const match = createMatch();
    const cached = createWordCache(match);
    const word = 'а'.repeat(MAX_CACHED_WORD_LENGTH + 1);

    cached(word);
    cached(word);

    expect(match).toHaveBeenCalledTimes(2);
  });

  test('очищается, когда слов слишком много', () => {
    const match = createMatch();
    const cached = createWordCache(match);

    for (let index = 0; index <= MAX_CACHED_WORDS; index += 1) {
      cached(`слово${index}`);
    }

    match.mockClear();

    expect(cached('слово0')).toBeUndefined();
    expect(cached(`слово${MAX_CACHED_WORDS}`)).toBeUndefined();
    expect(match).toHaveBeenCalledTimes(1);
  });
});
