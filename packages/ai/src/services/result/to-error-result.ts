import type { Filter, ModerationResult } from '@drennae-slova/core';

import type { ErrorPolicy } from '../../models/index.js';

import { toCleanResult } from './to-clean-result.js';
import { toRulesResult } from './to-rules-result.js';

export const toErrorResult = (
  text: string,
  filter: Filter,
  onError: ErrorPolicy,
): ModerationResult => {
  if (onError === 'native') {
    const matches = filter.find(text);

    return { ...toRulesResult(matches), source: 'rules', status: 'error' };
  }

  return {
    ...toCleanResult(),
    isProfane: onError === 'block',
    status: 'error',
  };
};
