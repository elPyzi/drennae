import { describe, expect, test } from 'bun:test';

import { splitText } from '../index.js';

describe('splitText', () => {
  test('режет по границам слов', () => {
    expect(splitText('один два три', 8)).toEqual(['один два', ' три']);
    expect(splitText('один два три', 7)).toEqual(['один', ' два', ' три']);
  });

  test('режет слово длиннее предела', () => {
    expect(splitText('абвгд', 2)).toEqual(['аб', 'вг', 'д']);
  });

  test('не рвёт эмодзи', () => {
    expect(splitText('аб😀в', 3)).toEqual(['аб', '😀в']);
  });

  test('всегда доходит до конца', () => {
    for (const text of ['😀😀', '    ', ' а б ', 'а  б']) {
      expect(splitText(text, 1).join('')).toBe(text);
    }

    expect(splitText('', 5)).toEqual([]);
  });
});
