import { z } from 'zod';

import { raceWithTimeout } from '../../libs/async/index.js';
import type { ModerationCache, Verdict } from '../../models/index.js';
import { toAiResult } from '../result/index.js';

export type VerdictCache = {
  get: (key: string, timeoutMs: number) => Promise<Verdict | undefined>;
  set: (key: string, verdict: Verdict, timeoutMs: number) => Promise<void>;
};

const createCachedSchema = (categories: readonly string[]) =>
  z.object({
    isProfane: z.boolean(),
    source: z.enum(['ai']).nullable(),
    matches: z.array(z.unknown()).max(0),
    category: z.enum([...categories]).nullable(),
    status: z.literal('done'),
  });

export const createVerdictCache = (
  cache: ModerationCache | false,
  categories: readonly string[],
): VerdictCache => {
  const schema = createCachedSchema(categories);

  const get: VerdictCache['get'] = async (key, timeoutMs) => {
    if (cache === false) {
      return undefined;
    }

    try {
      const reading = Promise.resolve(cache.get(key));
      const value = await raceWithTimeout(reading, timeoutMs);
      const { data } = schema.safeParse(value);
      const isConsistent = (data?.source === 'ai') === data?.isProfane;

      return isConsistent ? data : undefined;
    } catch {
      return undefined;
    }
  };

  const set: VerdictCache['set'] = async (key, verdict, timeoutMs) => {
    if (cache === false) {
      return;
    }

    try {
      const writing = Promise.resolve(cache.set(key, toAiResult(verdict)));

      await raceWithTimeout(writing, timeoutMs);
    } catch {
      return;
    }
  };

  return { get, set };
};
