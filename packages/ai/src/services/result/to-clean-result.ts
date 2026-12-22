import type { ModerationResult } from '@drennae-slova/core';

export const toCleanResult = (): ModerationResult => ({
  isProfane: false,
  source: null,
  matches: [],
  category: null,
  status: 'done',
});
