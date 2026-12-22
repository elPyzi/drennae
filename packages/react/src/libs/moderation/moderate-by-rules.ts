import type { ModerationResult } from '@drennae-slova/core';
import { defaultFilter } from '@drennae-slova/core';

import type { ModerationConfig } from '../../models/index.js';

export const moderateByRules = (
  text: string,
  { mode, filter = defaultFilter }: ModerationConfig,
): ModerationResult => {
  const matches = mode === 'ai' ? [] : filter.find(text);
  const isProfane = matches.length > 0;

  return {
    isProfane,
    source: isProfane ? 'rules' : null,
    matches,
    category: null,
    status: 'done',
  };
};
