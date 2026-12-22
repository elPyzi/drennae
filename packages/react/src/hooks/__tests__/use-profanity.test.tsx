import '../../__tests__/register-dom.js';
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, mock, test } from 'bun:test';
import { StrictMode } from 'react';

import type { ModerationResult } from '@drennae-slova/core';
import { createFilter, ru } from '@drennae-slova/core';

import { setupDom } from '../../__tests__/setup.js';
import type { AiConfig, UseProfanityOptions } from '../../index.js';
import { useProfanity } from '../../index.js';

setupDom();

const FIRST_TEXT = 'Площадка сегодня закрыта';
const SECOND_TEXT = 'Площадка завтра открыта';
const PROFANE_TEXT = 'Ты сyка последняя';

const toAnswer = (isProfane: boolean): ModerationResult => ({
  isProfane,
  source: isProfane ? 'ai' : null,
  matches: [],
  category: isProfane ? 'insult' : null,
  status: 'done',
});

const createRequest = () => {
  const calls: {
    text: string;
    signal: AbortSignal;
    resolve: (result: ModerationResult) => void;
    reject: (error: Error) => void;
  }[] = [];
  const request = mock(
    (text: string, { signal }: { signal: AbortSignal }) =>
      new Promise<ModerationResult>((resolve, reject) => {
        calls.push({ text, signal, resolve, reject });
      }),
  );

  return { calls, request };
};

type Props = { text: string };

const renderProfanity = (
  text: string,
  toOptions?: () => UseProfanityOptions,
  isStrict = false,
) =>
  renderHook((props: Props) => useProfanity(props.text, toOptions?.()), {
    initialProps: { text },
    ...(isStrict ? { wrapper: StrictMode } : {}),
  });

const toAiOptions =
  (mode: 'ai' | 'hybrid', ai: Omit<AiConfig, 'api'>) =>
  (): UseProfanityOptions => ({
    mode,
    ai: { api: '/moderate', ...ai },
    filter: createFilter({ languages: [ru] }),
  });

describe('native', () => {
  test('проверяет текст при каждом изменении', () => {
    const { result, rerender } = renderProfanity(FIRST_TEXT);

    expect(result.current).toMatchObject({
      isProfane: false,
      source: null,
      matches: [],
      censored: FIRST_TEXT,
      status: 'done',
    });
    expect(result.current.fieldProps['aria-invalid']).toBeUndefined();
    expect(result.current.fieldProps['aria-describedby']).toBeUndefined();

    rerender({ text: 'Ты сyка' });

    expect(result.current).toMatchObject({
      isProfane: true,
      source: 'rules',
      censored: 'Ты ****',
      status: 'done',
    });
    expect(result.current.matches).toHaveLength(1);
    expect(result.current.fieldProps['aria-invalid']).toBe(true);
  });

  test('связывает ошибку с полем и сохраняет своё описание', () => {
    const { result, rerender } = renderProfanity(FIRST_TEXT, () => ({
      describedBy: 'hint',
    }));

    expect(result.current.fieldProps['aria-describedby']).toBe('hint');

    rerender({ text: 'Ты сyка' });

    const { id, role } = result.current.errorProps;

    expect(role).toBe('alert');
    expect(result.current.fieldProps['aria-describedby']).toBe(`hint ${id}`);
  });

  test('check отвечает по последнему тексту', async () => {
    const { result, rerender } = renderProfanity(FIRST_TEXT);
    const { check } = result.current;

    rerender({ text: 'Ты сyка' });

    const answer = await act(() => check());

    expect(answer).toMatchObject({ isProfane: true, source: 'rules' });
  });
});

describe('ai', () => {
  test('спрашивает модель при потере фокуса', async () => {
    const { calls, request } = createRequest();
    const { result } = renderProfanity(
      PROFANE_TEXT,
      toAiOptions('ai', { request }),
    );

    expect(result.current).toMatchObject({ isProfane: false, status: 'idle' });

    act(() => result.current.fieldProps.onBlur());

    expect(result.current.status).toBe('checking');
    expect(calls[0]?.text).toBe(PROFANE_TEXT);

    await act(async () => calls[0]?.resolve(toAnswer(true)));

    expect(result.current).toMatchObject({
      isProfane: true,
      source: 'ai',
      matches: [],
      category: 'insult',
      censored: PROFANE_TEXT,
      status: 'done',
    });
  });

  test('не отправляет короткий текст', async () => {
    const { request } = createRequest();
    const { result } = renderProfanity(
      'сyка',
      toAiOptions('ai', { request, minLength: 5 }),
    );

    await act(async () => result.current.fieldProps.onBlur());

    expect(request).not.toHaveBeenCalled();
    expect(result.current).toMatchObject({ isProfane: false, status: 'done' });
  });

  test('не повторяет запрос для того же текста', async () => {
    const { calls, request } = createRequest();
    const { result, rerender } = renderProfanity(
      FIRST_TEXT,
      toAiOptions('ai', { request }),
    );

    act(() => result.current.fieldProps.onBlur());
    rerender({ text: FIRST_TEXT });

    const answer = result.current.check();

    await act(async () => calls[0]?.resolve(toAnswer(true)));

    expect(await answer).toEqual(toAnswer(true));
    await act(() => result.current.check());
    expect(request).toHaveBeenCalledTimes(1);
  });

  test('manual ждёт вызова check', async () => {
    const request = mock(async () => toAnswer(true));
    const { result } = renderProfanity(
      FIRST_TEXT,
      toAiOptions('ai', { request, checkOn: 'manual' }),
    );

    await act(async () => result.current.fieldProps.onBlur());
    expect(request).not.toHaveBeenCalled();

    await act(() => result.current.check());
    expect(result.current.isProfane).toBe(true);
  });

  test('новый текст сбрасывает ответ и отменяет запрос', async () => {
    const { calls, request } = createRequest();
    const { result, rerender } = renderProfanity(
      FIRST_TEXT,
      toAiOptions('ai', { request }),
    );
    const first = result.current.check().catch((error: unknown) => error);

    rerender({ text: SECOND_TEXT });

    expect(calls[0]?.signal.aborted).toBe(true);
    expect(result.current.status).toBe('idle');

    act(() => result.current.fieldProps.onBlur());
    await act(async () => calls[1]?.resolve(toAnswer(false)));
    await act(async () => calls[0]?.resolve(toAnswer(true)));

    expect(await first).toMatchObject({ name: 'AbortError' });
    expect(calls[1]?.text).toBe(SECOND_TEXT);
    expect(result.current).toMatchObject({ isProfane: false, status: 'done' });

    rerender({ text: FIRST_TEXT });
    expect(result.current.status).toBe('idle');
  });

  test('размонтирование отменяет запрос', async () => {
    const { calls, request } = createRequest();
    const { result, unmount } = renderProfanity(
      FIRST_TEXT,
      toAiOptions('ai', { request }),
    );

    act(() => result.current.fieldProps.onBlur());
    unmount();

    expect(calls[0]?.signal.aborted).toBe(true);
    await act(async () => calls[0]?.resolve(toAnswer(true)));
    expect(result.current.status).toBe('checking');
  });

  test('pause ждёт паузу после правки', async () => {
    const request = mock(async () => toAnswer(false));
    const { rerender } = renderProfanity(
      FIRST_TEXT,
      toAiOptions('ai', { request, checkOn: 'pause', pauseMs: 100 }),
    );

    await act(() => Bun.sleep(150));
    expect(request).not.toHaveBeenCalled();

    rerender({ text: `${FIRST_TEXT}!` });
    await act(() => Bun.sleep(30));
    rerender({ text: SECOND_TEXT });
    await act(() => Bun.sleep(30));
    expect(request).not.toHaveBeenCalled();

    await act(() => Bun.sleep(120));
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith(SECOND_TEXT, expect.anything());
  });
});

describe('ошибка запроса', () => {
  test.each([
    ['allow', PROFANE_TEXT, false, null],
    ['block', FIRST_TEXT, true, 'ai'],
    ['native', PROFANE_TEXT, true, 'rules'],
    ['native', FIRST_TEXT, false, null],
  ] as const)(
    'onError %s для «%s»',
    async (onError, text, isProfane, source) => {
      const request = mock(async () => {
        throw new Error('offline');
      });
      const { result } = renderProfanity(
        text,
        toAiOptions('ai', { request, onError }),
      );

      await act(() => result.current.check());

      expect(result.current).toMatchObject({
        isProfane,
        source,
        matches: [],
        status: 'error',
      });
    },
  );

  test('после ошибки можно проверить ещё раз', async () => {
    const { calls, request } = createRequest();
    const { result } = renderProfanity(
      FIRST_TEXT,
      toAiOptions('hybrid', { request, onError: 'native' }),
    );

    act(() => result.current.fieldProps.onBlur());
    await act(async () => calls[0]?.reject(new Error('offline')));
    expect(result.current).toMatchObject({ isProfane: false, status: 'error' });

    act(() => result.current.fieldProps.onBlur());
    await act(async () => calls[1]?.resolve(toAnswer(true)));
    expect(result.current).toMatchObject({ isProfane: true, status: 'done' });
  });
});

describe('hybrid', () => {
  test('не отправляет запрос, если сработали правила', async () => {
    const { request } = createRequest();
    const { result } = renderProfanity(
      PROFANE_TEXT,
      toAiOptions('hybrid', { request }),
    );

    await act(() => result.current.check());

    expect(request).not.toHaveBeenCalled();
    expect(result.current).toMatchObject({
      isProfane: true,
      source: 'rules',
      status: 'done',
    });
  });

  test('работает в StrictMode', async () => {
    const request = mock(async () => toAnswer(true));
    const { result, rerender } = renderProfanity(
      PROFANE_TEXT,
      toAiOptions('hybrid', { request }),
      true,
    );

    rerender({ text: FIRST_TEXT });
    act(() => result.current.fieldProps.onBlur());

    await waitFor(() => expect(result.current.status).toBe('done'));
    expect(result.current).toMatchObject({ isProfane: true, source: 'ai' });
    expect(request).toHaveBeenCalledTimes(1);
  });
});
