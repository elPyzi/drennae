import { describe, expect, test } from 'bun:test';

import type { Language } from '../../../index.js';
import { be, createFilter, en, ru } from '../../../index.js';

const filter = createFilter({ languages: [ru, be, en] });

describe('find', () => {
  test('возвращает слова с позициями в исходном тексте', () => {
    expect(filter.find('Ты сyка, *fuck* х у й')).toEqual([
      {
        word: 'сyка',
        start: 3,
        end: 7,
        language: 'ru',
        level: 'strong',
        censored: '****',
      },
      {
        word: 'fuck',
        start: 10,
        end: 14,
        language: 'en',
        level: 'strong',
        censored: '****',
      },
      {
        word: 'х у й',
        start: 16,
        end: 21,
        language: 'ru',
        level: 'strong',
        censored: '*****',
      },
    ]);
  });

  test('не сдвигает позиции из-за ударений и невидимых символов', () => {
    const text = 'да су\u0301ка нет';
    const [match] = filter.find(text);

    expect(text.slice(match?.start, match?.end)).toBe('су\u0301ка');
  });
});

describe('split и censor', () => {
  test('куски складываются в исходный текст', () => {
    const text = 'Ты сука, уйди';
    const parts = filter.split(text);

    expect(parts.map((part) => part.text)).toEqual(['Ты ', 'сука', ', уйди']);
    expect(parts.map((part) => part.text).join('')).toBe(text);
  });

  test('закрывает слово звёздочками', () => {
    expect(filter.censor('Ты сука, уйди')).toBe('Ты ****, уйди');
  });

  test('принимает свою замену', () => {
    const byText = createFilter({ languages: [ru], censorWith: '[скрыто]' });
    const byFunction = createFilter({
      languages: [ru],
      censorWith: ({ word }) => `${word.charAt(0)}…`,
    });

    expect(byText.censor('Ты сука')).toBe('Ты [скрыто]');
    expect(byFunction.censor('Ты сука')).toBe('Ты с…');
  });
});

describe('настройки', () => {
  test('mild добавляет грубые слова', () => {
    const mild = createFilter({ languages: [ru, be, en], level: 'mild' });

    expect(filter.check('Ты дурак')).toBe(false);
    expect(mild.check('Ты дурак')).toBe(true);
    expect(mild.check('Ты сука')).toBe(true);
    expect(mild.check('Вот недоумок')).toBe(true);
    expect(mild.check('Ну ты і тупіца')).toBe(true);
    expect(mild.check('Страховка и скакалка')).toBe(false);
    expect(mild.check('Недоумение и усердие')).toBe(false);
    expect(mild.check('Лохматый пёс в дурном настроении')).toBe(false);
    expect(mild.check('Her other prostitution article')).toBe(false);
  });

  test.each([
    ['similarChars', 'сyка'],
    ['translit', 'blyad'],
    ['spaced', 'х у й'],
    ['masked', 'п*зда'],
    ['repeated', 'сууука'],
  ])('detect.%s можно выключить', (name, text) => {
    const strict = createFilter({ languages: [ru], detect: { [name]: false } });

    expect(filter.check(text)).toBe(true);
    expect(strict.check(text)).toBe(false);
    expect(strict.check('сука')).toBe(true);
  });

  test('ignoreWords принимает слово и начало слова', () => {
    const custom = createFilter({
      languages: [ru],
      ignoreWords: ['Сука', 'муд*'],
    });

    expect(custom.check('сука')).toBe(false);
    expect(custom.check('суки')).toBe(true);
    expect(custom.check('мудак')).toBe(false);
  });

  test('extraRoots добавляет корни к языку', () => {
    const custom = createFilter({
      languages: [ru],
      extraRoots: { ru: [{ root: 'редиск', level: 'strong' }] },
    });

    expect(custom.check('Редиска')).toBe(true);
    expect(custom.check('сука')).toBe(true);
  });

  test('работает со своим языком', () => {
    const pl: Language<'pl'> = {
      code: 'pl',
      prefixes: ['za'],
      roots: [{ root: 'jeb', level: 'strong' }],
      exceptions: [],
      similarChars: { '3': 'e' },
    };
    const custom = createFilter({ languages: [pl] });

    expect(custom.check('zaj3bisty')).toBe(true);
    expect(custom.check('dzień dobry')).toBe(false);
  });

  test('сообщает об ошибке в настройках', () => {
    const broken: Language = {
      code: 'xx',
      prefixes: [],
      roots: [{ root: '', level: 'strong' }],
      exceptions: [],
      similarChars: {},
    };

    expect(() => createFilter({ languages: [] })).toThrow(TypeError);
    expect(() => createFilter({ languages: [broken] })).toThrow('empty root');
  });

  test('читает любые знаки Юникода и находит мат оформленными буквами', () => {
    const text = '𐌰𐌱 😀👨‍👩‍👧 𝐟𝐮𝐜𝐤 \ud83d 漢字 \u0301';
    const [match] = createFilter({ languages: [ru, be, en] }).find(text);

    expect(match?.word).toBe('𝐟𝐮𝐜𝐤');
    expect(text.slice(match?.start, match?.end)).toBe('𝐟𝐮𝐜𝐤');
  });
});
