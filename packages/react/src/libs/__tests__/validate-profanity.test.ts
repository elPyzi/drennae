import { describe, expect, mock, spyOn, test } from 'bun:test';

import type { ModerationResult } from '@drennae-slova/core';
import { createFilter, ru } from '@drennae-slova/core';

import { validateProfanity } from '../../index.js';

const MESSAGE = 'Уберите нецензурные слова';
const CLEAN_TEXT = 'Площадка сегодня закрыта';

const toAnswer = (isProfane: boolean): ModerationResult => ({
  isProfane,
  source: isProfane ? 'ai' : null,
  matches: [],
  category: isProfane ? 'insult' : null,
  status: 'done',
});

describe('validateProfanity по правилам', () => {
  test('отвечает синхронно', () => {
    const validate = validateProfanity({ message: MESSAGE });

    expect(validate('Ты сyка')).toBe(MESSAGE);
    expect(validate(CLEAN_TEXT)).toBe(true);
  });

  test('пропускает пустое значение', () => {
    const validate = validateProfanity({ message: MESSAGE });

    expect([validate(''), validate(null), validate(undefined)]).toEqual([
      true,
      true,
      true,
    ]);
  });

  test('использует свой фильтр', () => {
    const filter = createFilter({ languages: [ru] });
    const validate = validateProfanity({ message: MESSAGE, filter });

    expect(validate('fuck')).toBe(true);
  });
});

describe('validateProfanity через модель', () => {
  test('hybrid не отправляет запрос, если сработали правила', async () => {
    const request = mock(async () => toAnswer(false));
    const validate = validateProfanity({
      message: MESSAGE,
      mode: 'hybrid',
      ai: { api: '/moderate', request },
    });

    expect(await validate('Ты сyка последняя')).toBe(MESSAGE);
    expect(request).not.toHaveBeenCalled();
    expect(await validate(CLEAN_TEXT)).toBe(true);
    expect(request).toHaveBeenCalledTimes(1);
  });

  test('ai отдаёт решение модели', async () => {
    const validate = validateProfanity({
      message: MESSAGE,
      mode: 'ai',
      ai: { api: '/moderate', request: async () => toAnswer(true) },
    });

    expect(await validate(CLEAN_TEXT)).toBe(MESSAGE);
    expect(await validate('коротко')).toBe(true);
    expect(await validate(null)).toBe(true);
  });

  test('отправляет POST с текстом и заголовками', async () => {
    const fetchSpy = spyOn(globalThis, 'fetch').mockResolvedValue(
      Response.json(toAnswer(true)),
    );
    const validate = validateProfanity({
      message: MESSAGE,
      mode: 'ai',
      ai: { api: 'http://localhost/moderate', headers: { 'x-app': 'demo' } },
    });

    expect(await validate(CLEAN_TEXT)).toBe(MESSAGE);
    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost/moderate',
      expect.objectContaining({
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-app': 'demo' },
        body: JSON.stringify({ text: CLEAN_TEXT }),
      }),
    );
    fetchSpy.mockRestore();
  });

  test.each([
    ['код 500', () => Response.json(toAnswer(false), { status: 500 })],
    ['ответ другой формы', () => Response.json({ isProfane: 'нет' })],
    ['не JSON', () => new Response('<html>')],
    [
      'сломанные совпадения',
      () => Response.json({ ...toAnswer(false), matches: [{ word: 1 }] }),
    ],
  ])('считает ошибкой: %s', async (_, toResponse) => {
    const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(
      Object.assign(async () => toResponse(), { preconnect: () => undefined }),
    );
    const ai = { api: 'http://localhost/moderate' };
    const allow = validateProfanity({ message: MESSAGE, mode: 'ai', ai });
    const block = validateProfanity({
      message: MESSAGE,
      mode: 'ai',
      ai: { ...ai, onError: 'block' },
    });

    expect(await allow(CLEAN_TEXT)).toBe(true);
    expect(await block(CLEAN_TEXT)).toBe(MESSAGE);
    fetchSpy.mockRestore();
  });
});
