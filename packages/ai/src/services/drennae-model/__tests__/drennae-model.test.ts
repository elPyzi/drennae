import { beforeEach, describe, expect, mock, test } from 'bun:test';

import { createModerator, drennaeModel } from '../../../index.js';

const texts: string[] = [];
let failuresLeft = 0;

const pipeline = mock(async (..._args: unknown[]) => {
  if (failuresLeft > 0) {
    failuresLeft -= 1;

    throw new Error('No network');
  }

  return async (text: string) => {
    texts.push(text);

    return {
      data: new Float32Array([text.includes('расстрелять') ? 1 : 0, 1]),
    };
  };
});

await mock.module('@huggingface/transformers', () => ({ pipeline }));

const WEIGHTS = {
  model: 'test/reader',
  revision: 'abc',
  threshold: 0.6,
  bias: -5,
  weights: [10, 0],
};

const THREAT = {
  isProfane: true,
  source: 'ai',
  matches: [],
  category: 'threat',
  status: 'done',
};

beforeEach(() => {
  texts.length = 0;
  failuresLeft = 0;
  pipeline.mockClear();
});

describe('drennaeModel', () => {
  test('находит угрозу и пропускает обычный текст', async () => {
    const model = drennaeModel({ weights: WEIGHTS });
    const moderator = createModerator({ ai: { model } });

    expect(await moderator.check('расстрелять бы вас')).toMatchObject(THREAT);
    expect(await moderator.check('Отличный корт')).toMatchObject({
      isProfane: false,
      status: 'done',
    });
    expect(texts).toEqual([
      'query: расстрелять бы вас',
      'query: Отличный корт',
    ]);
  });

  test('не вызывается, если сработали правила', async () => {
    const model = drennaeModel({ weights: WEIGHTS });
    const result = await createModerator({ ai: { model } }).check('Ты сука');

    expect(result.source).toBe('rules');
    expect(pipeline).not.toHaveBeenCalled();
  });

  test('порог из настроек важнее порога из весов', async () => {
    const strict = drennaeModel({ weights: WEIGHTS, threshold: 0.999 });

    expect(await strict.check('расстрелять бы вас')).toEqual({
      isProfane: false,
      category: null,
    });
  });

  test('загружается один раз и с нужной версией', async () => {
    const model = drennaeModel({ weights: WEIGHTS, cacheDir: '/models' });

    await Promise.all([model.load(), model.load(), model.check('Привет')]);

    expect(pipeline).toHaveBeenCalledTimes(1);
    expect(pipeline).toHaveBeenCalledWith('feature-extraction', 'test/reader', {
      dtype: 'q8',
      revision: 'abc',
      cache_dir: '/models',
    });
  });

  test('после неудачной загрузки пробует снова', async () => {
    failuresLeft = 1;

    const model = drennaeModel({ weights: WEIGHTS });

    expect(model.load()).rejects.toThrow('No network');
    await model.load().catch(() => undefined);
    await model.load();

    expect(pipeline).toHaveBeenCalledTimes(2);
  });

  test('ошибка загрузки не роняет проверку', async () => {
    failuresLeft = 1;

    const model = drennaeModel({ weights: WEIGHTS });
    const result = await createModerator({ ai: { model } }).check('Привет');

    expect(result).toMatchObject({ isProfane: false, status: 'error' });
  });

  test('ищет угрозу во всём длинном тексте', async () => {
    const model = drennaeModel({ weights: WEIGHTS });
    const text = `${'хороший корт '.repeat(60)} расстрелять`;

    expect((await model.check(text)).category).toBe('threat');
    expect(texts.length).toBeGreaterThan(1);
  });

  test('берёт ответ из кеша', async () => {
    const model = drennaeModel({ weights: WEIGHTS });
    const moderator = createModerator({ ai: { model } });

    await moderator.check('расстрелять бы вас');

    expect(await moderator.check('расстрелять бы вас')).toMatchObject(THREAT);
    expect(texts).toHaveLength(1);
  });

  test('сообщает о весах от другой модели при загрузке', async () => {
    const model = drennaeModel({ weights: { ...WEIGHTS, weights: [1] } });

    expect(model.load()).rejects.toThrow('weights do not match');
  });

  test('не принимает неверные настройки', () => {
    expect(() => drennaeModel({ weights: WEIGHTS, threshold: 1 })).toThrow(
      TypeError,
    );
    expect(() =>
      drennaeModel({ weights: { ...WEIGHTS, weights: [] } }),
    ).toThrow(TypeError);
    expect(() =>
      drennaeModel({ weights: { ...WEIGHTS, bias: Number.NaN } }),
    ).toThrow(TypeError);
  });
});
