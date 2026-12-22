import 'reflect-metadata';
import type { DynamicModule } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { MockLanguageModelV4 } from 'ai/test';
import { afterEach, describe, expect, test } from 'bun:test';
import { validate, validateSync } from 'class-validator';

import {
  createFilter,
  IsNotProfane,
  ProfanityModule,
  ProfanityService,
  ru,
} from '../index.js';

class ReviewDto {
  @IsNotProfane({ message: 'Без мата' })
  text: string;

  constructor(text: string) {
    this.text = text;
  }
}

class NicknameDto {
  @IsNotProfane({ filter: createFilter({ languages: [ru] }) })
  nickname: string;

  constructor(nickname: string) {
    this.nickname = nickname;
  }
}

const createModel = (isProfane: boolean): MockLanguageModelV4 =>
  new MockLanguageModelV4({
    doGenerate: {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            isProfane,
            category: isProfane ? 'insult' : null,
          }),
        },
      ],
      finishReason: { unified: 'stop', raw: undefined },
      usage: {
        inputTokens: {
          total: 1,
          noCache: 1,
          cacheRead: undefined,
          cacheWrite: undefined,
        },
        outputTokens: { total: 1, text: 1, reasoning: undefined },
      },
      warnings: [],
    },
  });

let app: TestingModule | undefined;

const start = async (module: DynamicModule): Promise<ProfanityService> => {
  app = await Test.createTestingModule({ imports: [module] }).compile();
  await app.init();

  return app.get(ProfanityService);
};

afterEach(async () => {
  await app?.close();
  app = undefined;
});

describe('ProfanityModule', () => {
  test('без модуля декоратор работает с настройками по умолчанию', () => {
    expect(validateSync(new ReviewDto('сука'))).toHaveLength(1);
    expect(validateSync(new ReviewDto('привет'))).toEqual([]);
  });

  test('декоратор берёт настройки модуля и забывает их после закрытия', async () => {
    await start(ProfanityModule.forRoot({ filter: { ignoreWords: ['сука'] } }));

    expect(validateSync(new ReviewDto('сука'))).toEqual([]);
    expect(validateSync(new ReviewDto('мудак'))[0]?.constraints).toEqual({
      isNotProfane: 'Без мата',
    });

    await app?.close();
    app = undefined;

    expect(validateSync(new ReviewDto('сука'))).toHaveLength(1);
  });

  test('фильтр поля важнее настроек модуля', async () => {
    await start(ProfanityModule.forRoot({ filter: { ignoreWords: ['сука'] } }));

    expect(validateSync(new NicknameDto('сука'))).toHaveLength(1);
  });

  test('forRootAsync получает зависимости', async () => {
    const service = await start(
      ProfanityModule.forRootAsync({
        imports: [
          {
            module: class WordsModule {},
            providers: [{ provide: 'WORDS', useValue: ['сука'] }],
            exports: ['WORDS'],
          },
        ],
        inject: ['WORDS'],
        useFactory: (ignoreWords: string[]) => ({ filter: { ignoreWords } }),
      }),
    );

    expect(service.isProfane('сука')).toBe(false);
    expect(service.isProfane('мудак')).toBe(true);
  });

  test('сервис ищет и скрывает слова', async () => {
    const service = await start(ProfanityModule.forRoot());

    expect(service.find('Ты сука')).toHaveLength(1);
    expect(service.split('Ты сука')).toHaveLength(2);
    expect(service.censor('Ты сука')).toBe('Ты ****');
    expect(await service.moderate('Ты сука')).toMatchObject({
      isProfane: true,
      source: 'rules',
      status: 'done',
    });
    expect(await service.moderateMany(['да', 'сука'])).toMatchObject([
      { isProfane: false, source: null },
      { isProfane: true, source: 'rules' },
    ]);
  });

  test('с ai декоратор и сервис спрашивают модель', async () => {
    const model = createModel(true);
    const service = await start(ProfanityModule.forRoot({ ai: { model } }));

    expect(await validate(new ReviewDto('Ты бездарность'))).toHaveLength(1);
    expect(await service.moderate('Ты бездарность')).toMatchObject({
      isProfane: true,
      source: 'ai',
      category: 'insult',
    });
    expect(model.doGenerateCalls).toHaveLength(1);
  });

  test('в hybrid мат отклоняется без запроса к модели', async () => {
    const model = createModel(false);

    await start(ProfanityModule.forRoot({ mode: 'hybrid', ai: { model } }));

    expect(await validate(new ReviewDto('сука'))).toHaveLength(1);
    expect(model.doGenerateCalls).toHaveLength(0);
    expect(await validate(new ReviewDto('Хорошая игра'))).toEqual([]);
    expect(model.doGenerateCalls).toHaveLength(1);
  });
});
