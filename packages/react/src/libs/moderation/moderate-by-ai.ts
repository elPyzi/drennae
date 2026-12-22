import type { ModerationResult } from '@drennae-slova/core';
import { defaultFilter } from '@drennae-slova/core';

import { DEFAULT_ON_ERROR } from '../../constants/index.js';
import type { AiModeration } from '../../models/index.js';

import { isModerationResult } from './is-moderation-result.js';
import { requestModeration } from './request-moderation.js';

const toFailedResult = (
  text: string,
  { ai, filter = defaultFilter }: AiModeration,
): ModerationResult => {
  const { onError = DEFAULT_ON_ERROR } = ai;
  const isBlocked = onError === 'block';
  const isFoundByRules = onError === 'native' && filter.check(text);
  const ruleSource = isFoundByRules ? 'rules' : null;

  return {
    isProfane: isBlocked || isFoundByRules,
    source: isBlocked ? 'ai' : ruleSource,
    matches: [],
    category: null,
    status: 'error',
  };
};

export const moderateByAi = async (
  text: string,
  config: AiModeration,
  signal: AbortSignal,
): Promise<ModerationResult> => {
  try {
    const answer = await requestModeration(text, config.ai, signal);
    const isValid = isModerationResult(answer);

    signal.throwIfAborted();

    if (!isValid) {
      throw new TypeError('Moderation answer has an unexpected format');
    }

    return config.mode === 'ai' ? { ...answer, matches: [] } : answer;
  } catch {
    signal.throwIfAborted();

    return toFailedResult(text, config);
  }
};
