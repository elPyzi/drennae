import { describe, expect, test } from 'bun:test';
import * as z from 'zod';
import * as mini from 'zod/mini';
import * as z3 from 'zod/v3';

import { createFilter, ru } from '@drennae-slova/core';

import { notProfane } from '../../index.js';

const MESSAGE = 'Уберите нецензурные слова';

describe('notProfane', () => {
  test('отклоняет мат с заданным сообщением', () => {
    const schema = z.object({ text: z.string().refine(notProfane(), MESSAGE) });
    const result = schema.safeParse({ text: 'Ты сyка' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      message: MESSAGE,
      path: ['text'],
    });
    expect(schema.safeParse({ text: 'Площадка закрыта' }).success).toBe(true);
  });

  test('работает с optional', () => {
    const schema = z.string().refine(notProfane()).optional();

    expect(schema.safeParse(undefined).success).toBe(true);
  });

  test('принимает свой фильтр', () => {
    const filter = createFilter({ languages: [ru], ignoreWords: ['сука'] });
    const schema = z.string().refine(notProfane({ filter }));

    expect(schema.safeParse('сука').success).toBe(true);
    expect(schema.safeParse('мудак').success).toBe(false);
  });

  test('ждёт модератора в safeParseAsync', async () => {
    const moderator = {
      check: (text: string) =>
        Promise.resolve({
          isProfane: text === 'грубость',
          source: null,
          matches: [],
          category: null,
          status: 'done' as const,
        }),
    };
    const schema = z.string().refine(notProfane({ moderator }));

    expect((await schema.safeParseAsync('грубость')).success).toBe(false);
    expect((await schema.safeParseAsync('спасибо')).success).toBe(true);
  });

  test('подходит для zod 3 и zod mini', () => {
    const old = z3.string().refine(notProfane(), MESSAGE);
    const small = mini.string().check(mini.refine(notProfane(), MESSAGE));

    expect(old.safeParse('сука').success).toBe(false);
    expect(old.safeParse('привет').success).toBe(true);
    expect(small.safeParse('сука').success).toBe(false);
    expect(small.safeParse('привет').success).toBe(true);
  });
});
