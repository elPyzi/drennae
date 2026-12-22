import { describe, expect, test } from 'bun:test';

import { normalizeWord, transliterate, trimToken } from '../index.js';

describe('normalizeWord', () => {
  test('приводит к нижнему регистру и сокращает повторы', () => {
    expect(normalizeWord('СУУУУУКА')).toBe('сууука');
  });

  test('сохраняет «й», записанную двумя символами', () => {
    expect(normalizeWord('и\u0306')).toBe('й');
  });
});

describe('transliterate', () => {
  test('сначала берёт самое длинное сочетание', () => {
    const table = new Map([
      ['s', 'с'],
      ['h', 'х'],
      ['sh', 'ш'],
      ['a', 'а'],
    ]);

    expect(transliterate('shas', table, 2)).toBe('шас');
  });
});

describe('trimToken', () => {
  test('убирает символы по краям и сдвигает позиции', () => {
    expect(trimToken({ text: '*слово12', start: 5, end: 13 })).toEqual({
      text: 'слово',
      start: 6,
      end: 11,
    });
  });

  test('не зависает на буквах из двух кодов', () => {
    expect(trimToken({ text: '1𐌰𐌱2', start: 3, end: 9 })).toEqual({
      text: '𐌰𐌱',
      start: 4,
      end: 8,
    });
  });

  test('возвращает пустой текст, если букв нет', () => {
    expect(trimToken({ text: '***', start: 0, end: 3 }).text).toBe('');
  });
});
