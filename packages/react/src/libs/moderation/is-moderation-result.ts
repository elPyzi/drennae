import type { Match, ModerationResult } from '@drennae-slova/core';

const isMatch = (value: unknown): value is Match =>
  typeof value === 'object' &&
  value !== null &&
  'word' in value &&
  typeof value.word === 'string' &&
  'censored' in value &&
  typeof value.censored === 'string' &&
  'start' in value &&
  typeof value.start === 'number' &&
  'end' in value &&
  typeof value.end === 'number' &&
  'language' in value &&
  typeof value.language === 'string' &&
  'level' in value &&
  (value.level === 'strong' || value.level === 'mild');

export const isModerationResult = (value: unknown): value is ModerationResult =>
  typeof value === 'object' &&
  value !== null &&
  'isProfane' in value &&
  typeof value.isProfane === 'boolean' &&
  'source' in value &&
  (value.source === null ||
    value.source === 'rules' ||
    value.source === 'ai') &&
  'matches' in value &&
  Array.isArray(value.matches) &&
  value.matches.every(isMatch) &&
  'category' in value &&
  (value.category === null || typeof value.category === 'string') &&
  'status' in value &&
  (value.status === 'done' || value.status === 'error');
