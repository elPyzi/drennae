import type { ModerationResult } from '@drennae-slova/core';

import {
  DEFAULT_CACHE_SIZE,
  DEFAULT_CACHE_TTL_MS,
} from '../../constants/index.js';
import { validatePositiveInteger } from '../../libs/validation/index.js';
import type { MemoryCacheConfig, ModerationCache } from '../../models/index.js';

type Entry = {
  value: ModerationResult;
  expiresAt: number;
};

export const createMemoryCache = ({
  maxSize = DEFAULT_CACHE_SIZE,
  ttlMs = DEFAULT_CACHE_TTL_MS,
}: MemoryCacheConfig = {}): ModerationCache => {
  validatePositiveInteger('maxSize', maxSize);
  validatePositiveInteger('ttlMs', ttlMs);

  const entries = new Map<string, Entry>();

  const get = (key: string): ModerationResult | undefined => {
    const entry = entries.get(key);

    if (entry === undefined) {
      return undefined;
    }

    entries.delete(key);

    const isExpired = Date.now() >= entry.expiresAt;

    if (isExpired) {
      return undefined;
    }

    entries.set(key, entry);

    return entry.value;
  };

  const set = (key: string, value: ModerationResult): void => {
    entries.delete(key);
    entries.set(key, { value, expiresAt: Date.now() + ttlMs });

    const [oldestKey] = entries.keys();

    if (entries.size > maxSize && oldestKey !== undefined) {
      entries.delete(oldestKey);
    }
  };

  return { get, set };
};
