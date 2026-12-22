import type { Match, ModerationResult } from '@drennae-slova/core';

export const toRulesResult = (matches: Match[]): ModerationResult => ({
  isProfane: matches.length > 0,
  source: matches.length > 0 ? 'rules' : null,
  matches,
  category: null,
  status: 'done',
});
