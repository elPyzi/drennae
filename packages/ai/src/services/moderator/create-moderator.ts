import type {
  Filter,
  ModerationMode,
  ModerationResult,
  Moderator,
} from '@drennae-slova/core';
import { defaultFilter } from '@drennae-slova/core';

import { DEFAULT_CONCURRENCY } from '../../constants/index.js';
import type { Limiter } from '../../libs/async/index.js';
import { createLimiter } from '../../libs/async/index.js';
import { isBlank } from '../../libs/text/index.js';
import type {
  AiConfig,
  ModerationEvent,
  ModeratorConfig,
} from '../../models/index.js';
import {
  toAiResult,
  toCleanResult,
  toErrorResult,
  toRulesResult,
} from '../result/index.js';

import { createAiChecker } from './create-ai-checker.js';
import { resolveAiConfig } from './resolve-ai-config.js';

type Moderation = Omit<ModerationEvent, 'durationMs'>;

type Moderate = (
  text: string,
  limit: Limiter,
  signal?: AbortSignal,
) => Promise<Moderation>;

const createRulesModerate =
  (filter: Filter): Moderate =>
  async (text) => ({
    result: toRulesResult(filter.find(text)),
    isCached: false,
  });

const createAiModerate = (
  ai: AiConfig,
  filter: Filter,
  mode: Exclude<ModerationMode, 'native'>,
): Moderate => {
  const config = resolveAiConfig(ai);
  const checkWithAi = createAiChecker(config);

  return async (text, limit, signal) => {
    const matches = mode === 'hybrid' ? filter.find(text) : [];

    if (matches.length > 0) {
      return { result: toRulesResult(matches), isCached: false };
    }

    const { verdict, isCached, usage } = await checkWithAi(text, {
      limit,
      signal,
    });
    const result: ModerationResult =
      verdict === undefined
        ? toErrorResult(text, filter, config.onError)
        : toAiResult(verdict);

    return { result, isCached, usage };
  };
};

const createModerate = (
  { mode, ai }: Pick<ModeratorConfig, 'mode' | 'ai'>,
  filter: Filter,
): Moderate => {
  if (mode === 'native') {
    return createRulesModerate(filter);
  }

  if (ai !== undefined) {
    return createAiModerate(ai, filter, mode ?? 'hybrid');
  }

  if (mode !== undefined) {
    throw new TypeError(`Mode "${mode}" needs the ai config`);
  }

  return createRulesModerate(filter);
};

export const createModerator = ({
  mode,
  ai,
  filter = defaultFilter,
  onResult,
}: ModeratorConfig = {}): Moderator => {
  const moderate = createModerate({ mode, ai }, filter);
  const concurrency = ai?.concurrency ?? DEFAULT_CONCURRENCY;

  const notify = async (event: ModerationEvent): Promise<void> => {
    try {
      await onResult?.(event);
    } catch {
      return;
    }
  };

  const checkText = async (
    text: string,
    limit: Limiter,
    signal?: AbortSignal,
  ): Promise<ModerationResult> => {
    signal?.throwIfAborted();

    const startedAt = performance.now();
    const isEmpty = isBlank(text);
    const moderation: Moderation = isEmpty
      ? { result: toCleanResult(), isCached: false }
      : await moderate(text, limit, signal);

    void notify({ ...moderation, durationMs: performance.now() - startedAt });

    return moderation.result;
  };

  const check: Moderator['check'] = (text, { signal } = {}) =>
    checkText(text, createLimiter(concurrency), signal);

  const checkMany: Moderator['checkMany'] = async (texts, { signal } = {}) => {
    signal?.throwIfAborted();

    const limitTexts = createLimiter(concurrency);
    const limitRequests = createLimiter(concurrency);
    const checks = new Map<string, Promise<ModerationResult>>();

    const checkOnce = (text: string): Promise<ModerationResult> => {
      const result =
        checks.get(text) ??
        limitTexts(() => checkText(text, limitRequests, signal));

      checks.set(text, result);

      return result;
    };

    return Promise.all(texts.map(checkOnce));
  };

  return { check, checkMany };
};
