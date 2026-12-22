import { describe, expect, mock, test } from 'bun:test';

import type { Moderator } from '../../../index.js';
import { createModerationHandler, createModerator } from '../../../index.js';

const URL = 'http://localhost/api/moderation';
const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8' };

const createRequest = (
  body: BodyInit,
  headers: Record<string, string> = JSON_HEADERS,
) => new Request(URL, { method: 'POST', body, headers });

const toBody = (text: unknown) => JSON.stringify({ text });

const setup = (isAllowed = true, maxLength?: number) => {
  const { check } = createModerator();
  const spy = mock<Moderator['check']>(check);
  const handler = createModerationHandler({
    moderator: { check: spy },
    authorize: () => isAllowed,
    maxLength,
  });

  return { handler, check: spy };
};

const expectError = async (response: Response, status: number) => {
  const body = await response.json();

  expect(response.status).toBe(status);
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(Object.keys(body)).toEqual(['error']);
  expect(typeof body.error).toBe('string');

  return body.error;
};

describe('createModerationHandler', () => {
  test('200 с результатом проверки', async () => {
    const { handler, check } = setup();
    const request = createRequest(toBody('Ты сука'));
    const response = await handler(request);

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toMatchObject({
      isProfane: true,
      source: 'rules',
      status: 'done',
    });
    expect(check.mock.calls[0]?.[1]?.signal).toBe(request.signal);
  });

  test('405 с заголовком Allow', async () => {
    const response = await setup().handler(new Request(URL));

    expect(response.headers.get('allow')).toBe('POST');
    await expectError(response, 405);
  });

  test('401, если authorize вернул false', async () => {
    const { handler, check } = setup(false);

    await expectError(await handler(createRequest(toBody('Да'))), 401);
    expect(check).not.toHaveBeenCalled();
  });

  test('415, если это не JSON', async () => {
    const request = createRequest(toBody('Да'), {
      'content-type': 'text/plain',
    });

    await expectError(await setup().handler(request), 415);
  });

  test('400 на неверное тело', async () => {
    const { handler } = setup();
    const bodies = ['', '{', 'null', '[]', '{}', toBody(1), toBody(null)];

    for (const body of bodies) {
      await expectError(await handler(createRequest(body)), 400);
    }
  });

  test('413 на длинный текст', async () => {
    const { handler, check } = setup(true, 5);

    await expectError(await handler(createRequest(toBody('слово!'))), 413);
    expect((await handler(createRequest(toBody('слово')))).status).toBe(200);
    expect(check).toHaveBeenCalledTimes(1);
  });

  test('413 по content-length до чтения тела', async () => {
    const request = createRequest(toBody('Да'), {
      ...JSON_HEADERS,
      'content-length': '999999999',
    });

    await expectError(await setup().handler(request), 413);
    expect(request.bodyUsed).toBe(false);
  });

  test('413 без content-length, чтение останавливается на пределе', async () => {
    let sentChunks = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull: (controller) => {
        sentChunks += 1;
        controller.enqueue(new Uint8Array(1024).fill(97));

        if (sentChunks === 1000) {
          controller.close();
        }
      },
    });

    await expectError(
      await setup(true, 100).handler(createRequest(stream)),
      413,
    );
    expect(sentChunks).toBeLessThan(10);
  });

  test('500 без подробностей', async () => {
    const fail = () => Promise.reject(new Error('Секретный ключ'));
    const { check } = createModerator();
    const handlers = [
      createModerationHandler({
        moderator: { check: fail },
        authorize: () => true,
      }),
      createModerationHandler({ moderator: { check }, authorize: fail }),
    ];

    for (const handler of handlers) {
      const response = await handler(createRequest(toBody('Да')));

      expect(await expectError(response, 500)).toBe('Internal error');
    }
  });
});
