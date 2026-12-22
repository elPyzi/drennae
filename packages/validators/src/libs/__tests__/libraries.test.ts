import { type } from 'arktype';
import { describe, expect, test } from 'bun:test';
import Joi from 'joi';
import * as v from 'valibot';
import * as yup from 'yup';

import type { ModerationResult } from '@drennae-slova/core';

import { notProfane } from '../../index.js';

const MESSAGE = 'Уберите нецензурные слова';
const check = notProfane();

const moderator = {
  check: (text: string): Promise<ModerationResult> =>
    Promise.resolve({
      isProfane: text === 'грубость',
      source: null,
      matches: [],
      category: null,
      status: 'done',
    }),
};

describe('notProfane в других библиотеках', () => {
  test('Valibot', () => {
    const schema = v.pipe(v.string(), v.check(check, MESSAGE));

    expect(v.safeParse(schema, 'сука').issues?.[0].message).toBe(MESSAGE);
    expect(v.safeParse(schema, 'привет').success).toBe(true);
  });

  test('Valibot с модератором', async () => {
    const schema = v.pipeAsync(
      v.string(),
      v.checkAsync(notProfane({ moderator }), MESSAGE),
    );

    expect((await v.safeParseAsync(schema, 'грубость')).success).toBe(false);
    expect((await v.safeParseAsync(schema, 'спасибо')).success).toBe(true);
  });

  test('Yup', () => {
    const schema = yup
      .string()
      .test('not-profane', MESSAGE, (text) => check(text ?? ''));

    expect(() => schema.validateSync('сука')).toThrow(MESSAGE);
    expect(schema.validateSync('привет')).toBe('привет');
    expect(schema.validateSync(undefined)).toBeUndefined();
  });

  test('Yup с модератором', async () => {
    const ask = notProfane({ moderator });
    const schema = yup
      .string()
      .test('not-profane', MESSAGE, (text) => ask(text ?? ''));

    expect(await schema.isValid('грубость')).toBe(false);
    expect(await schema.isValid('спасибо')).toBe(true);
  });

  test('ArkType', () => {
    const schema = type('string').narrow(
      (text, ctx) => check(text) || ctx.mustBe('без нецензурных слов'),
    );

    expect(schema('сука')).toBeInstanceOf(type.errors);
    expect(schema('привет')).toBe('привет');
  });

  test('Joi', () => {
    const schema = Joi.string().custom((text: string, helpers) =>
      check(text) ? text : helpers.message({ custom: MESSAGE }),
    );

    expect(schema.validate('сука').error?.message).toBe(MESSAGE);
    expect(schema.validate('привет').error).toBeUndefined();
  });

  test('Joi с модератором', async () => {
    const ask = notProfane({ moderator });
    const schema = Joi.string().external(async (text: string, helpers) => {
      const isClean = await ask(text);

      return isClean ? text : helpers.message({ external: MESSAGE });
    });

    expect(schema.validateAsync('грубость')).rejects.toThrow(MESSAGE);
    expect(await schema.validateAsync('спасибо')).toBe('спасибо');
  });
});
