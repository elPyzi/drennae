import {
  CACHE_TIMEOUT_MS,
  MAX_CHUNKS,
  PROMPT_VERSION,
} from '../../constants/index.js';
import type { Limiter } from '../../libs/async/index.js';
import { createDeadline, createSharedRunner } from '../../libs/async/index.js';
import { isBlank, splitText, toHash } from '../../libs/text/index.js';
import type { AiAnswer } from '../../models/index.js';
import { createVerdictCache } from '../cache/index.js';
import { buildInstructions } from '../prompt/index.js';

import { askChunks } from './ask-chunks.js';
import { createAsk } from './create-ask.js';
import { createUsageCounter } from './create-usage-counter.js';
import { getModelKey } from './get-model-key.js';
import type { ResolvedAiConfig } from './resolve-ai-config.js';

type CheckOptions = {
  limit: Limiter;
  signal?: AbortSignal;
};

export type AiChecker = (
  text: string,
  options: CheckOptions,
) => Promise<AiAnswer>;

export const createAiChecker = ({
  model,
  categories,
  instructions: siteRules,
  timeoutMs,
  maxLength,
  cache,
}: ResolvedAiConfig): AiChecker => {
  const instructions = buildInstructions({
    categories,
    instructions: siteRules,
  });
  const ask = createAsk({ model, categories, instructions });
  const verdictCache = createVerdictCache(cache, categories);
  const runShared = createSharedRunner<AiAnswer>();
  const modelKey = getModelKey(model);

  const toKey = (text: string): Promise<string> =>
    toHash(
      JSON.stringify([
        PROMPT_VERSION,
        modelKey,
        categories,
        instructions,
        maxLength,
        text,
      ]),
    );

  const askAboutText = async (
    text: string,
    key: string,
    limit: Limiter,
    signal: AbortSignal,
  ): Promise<AiAnswer> => {
    const startedAt = performance.now();
    const cached = await verdictCache.get(
      key,
      Math.min(CACHE_TIMEOUT_MS, timeoutMs / 2),
    );

    if (cached !== undefined) {
      return { verdict: cached, isCached: true };
    }

    const usage = createUsageCounter();

    try {
      const chunks = splitText(text, maxLength).filter(
        (chunk) => !isBlank(chunk),
      );

      if (chunks.length > MAX_CHUNKS) {
        throw new RangeError('Text has too many chunks');
      }

      const deadline = createDeadline(
        timeoutMs - (performance.now() - startedAt),
      );
      const verdict = await askChunks({
        chunks,
        ask: (chunk, chunkSignal) =>
          ask({
            text: chunk,
            signal: chunkSignal,
            onUsage: usage.add,
          }),
        limit,
        deadline,
        signal,
      });

      await verdictCache.set(
        key,
        verdict,
        Math.min(CACHE_TIMEOUT_MS, deadline.getRemainingMs()),
      );

      return { verdict, isCached: false, usage: usage.get() };
    } catch {
      return { verdict: undefined, isCached: false, usage: usage.get() };
    }
  };

  return async (text, { limit, signal }) => {
    const key = await toKey(text);

    signal?.throwIfAborted();

    const { value, isFirst } = await runShared(
      key,
      (sharedSignal) => askAboutText(text, key, limit, sharedSignal),
      signal,
    );

    return isFirst ? value : { ...value, usage: undefined };
  };
};
