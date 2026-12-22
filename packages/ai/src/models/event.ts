import type { ModerationResult } from '@drennae-slova/core';

export type ModerationUsage = {
  inputTokens: number;
  outputTokens: number;
};

export type ModerationEvent = {
  result: ModerationResult;
  durationMs: number;
  usage?: ModerationUsage;
  isCached: boolean;
};
