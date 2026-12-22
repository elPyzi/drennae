import type { ModerationResult } from '@drennae-slova/core';

import { DEFAULT_MIN_LENGTH } from '../../constants/index.js';
import type { AiModeration, ModerationConfig } from '../../models/index.js';

export const isAiNeeded = (
  config: ModerationConfig,
  text: string,
  rulesResult: ModerationResult,
): config is AiModeration => {
  if (config.ai === undefined || rulesResult.isProfane) {
    return false;
  }

  const { minLength = DEFAULT_MIN_LENGTH } = config.ai;

  return text.trim().length >= Math.max(minLength, 1);
};
