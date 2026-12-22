import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { expect, mock, test } from 'bun:test';
import { validate } from 'class-validator';

import type { DrennaeModel } from '@drennae-slova/ai';

import { IsNotProfane, ProfanityModule, ProfanityService } from '../index.js';

class ReviewDto {
  @IsNotProfane()
  text: string;

  constructor(text: string) {
    this.text = text;
  }
}

test('угрозу помечает сервис, а декоратор её пропускает', async () => {
  const load = mock(async () => undefined);
  const model: DrennaeModel = {
    kind: 'drennae',
    id: 'test',
    load,
    check: async () => ({ isProfane: true, category: 'threat' }),
  };
  const app = await Test.createTestingModule({
    imports: [ProfanityModule.forRoot({ ai: { model } })],
  }).compile();

  await app.init();

  const threat = 'Расстрелять бы вас';
  const result = await app.get(ProfanityService).moderate(threat);

  expect(load).toHaveBeenCalledTimes(1);
  expect(result).toMatchObject({ category: 'threat', source: 'ai' });
  expect(await validate(new ReviewDto(threat))).toHaveLength(0);
  expect(await validate(new ReviewDto('Ты сука'))).toHaveLength(1);

  await app.close();
});
