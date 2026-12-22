import { describe, expect, test } from 'bun:test';
import { IsOptional, validate, validateSync } from 'class-validator';

import { createFilter, ru } from '@drennae-slova/core';

import { IsNotProfane } from '../../index.js';

const createDto = (decorator: PropertyDecorator, value: unknown): object => {
  class Dto {
    text: unknown = value;
  }

  decorator(Dto.prototype, 'text');

  return new Dto();
};

describe('IsNotProfane', () => {
  test('отклоняет мат и сообщает имя правила', () => {
    const [error] = validateSync(createDto(IsNotProfane(), 'Ты сyка'));

    expect(error?.constraints).toEqual({
      isNotProfane: 'text must not contain profanity',
    });
  });

  test('пропускает обычный текст', () => {
    expect(validateSync(createDto(IsNotProfane(), 'Площадка закрыта'))).toEqual(
      [],
    );
  });

  test('отклоняет не строку', () => {
    expect(validateSync(createDto(IsNotProfane(), 42))).toHaveLength(1);
  });

  test('принимает свой фильтр и сообщение', () => {
    const filter = createFilter({ languages: [ru], ignoreWords: ['сука'] });
    const decorator = IsNotProfane({ filter, message: 'Без мата' });
    const [error] = validateSync(createDto(decorator, 'мудак'));

    expect(validateSync(createDto(decorator, 'сука'))).toEqual([]);
    expect(error?.constraints).toEqual({ isNotProfane: 'Без мата' });
  });

  test('проверяет каждый элемент с each', () => {
    const decorator = IsNotProfane({ each: true });

    expect(validateSync(createDto(decorator, ['да', 'нет']))).toEqual([]);
    expect(validateSync(createDto(decorator, ['да', 'сука']))).toHaveLength(1);
  });

  test('не мешает IsOptional', () => {
    const dto = createDto(IsNotProfane(), undefined);

    IsOptional()(Object.getPrototypeOf(dto), 'text');

    expect(validateSync(dto)).toEqual([]);
  });

  test('ждёт ответа модератора', async () => {
    const decorator = IsNotProfane({
      moderator: {
        check: (text) =>
          Promise.resolve({
            isProfane: text === 'грубость',
            source: null,
            matches: [],
            category: null,
            status: 'done',
          }),
      },
    });

    expect(await validate(createDto(decorator, 'грубость'))).toHaveLength(1);
    expect(await validate(createDto(decorator, 'спасибо'))).toEqual([]);
  });
});
