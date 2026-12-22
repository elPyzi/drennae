import type { ModerationResult } from '@drennae-slova/core';

export type ModerationCache = {
  get: (
    key: string,
  ) => Promise<ModerationResult | undefined> | ModerationResult | undefined;
  set: (key: string, value: ModerationResult) => Promise<void> | void;
};

export type MemoryCacheConfig = {
  maxSize?: number;
  ttlMs?: number;
};
