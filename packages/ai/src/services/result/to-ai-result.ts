import type { ModerationResult } from '@drennae-slova/core';

import type { Verdict } from '../../models/index.js';

export const toAiResult = ({
  isProfane,
  category,
}: Verdict): ModerationResult => ({
  isProfane,
  source: isProfane ? 'ai' : null,
  matches: [],
  category: isProfane ? category : null,
  status: 'done',
});
