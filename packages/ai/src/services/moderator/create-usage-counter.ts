import type { LanguageModelUsage } from 'ai';

import type { ModerationUsage } from '../../models/index.js';

export type UsageCounter = {
  add: (usage: LanguageModelUsage | undefined) => void;
  get: () => ModerationUsage | undefined;
};

export const createUsageCounter = (): UsageCounter => {
  let total: ModerationUsage | undefined;

  const add: UsageCounter['add'] = (usage) => {
    const { inputTokens, outputTokens } = usage ?? {};

    if (inputTokens === undefined && outputTokens === undefined) {
      return;
    }

    total = {
      inputTokens: (total?.inputTokens ?? 0) + (inputTokens ?? 0),
      outputTokens: (total?.outputTokens ?? 0) + (outputTokens ?? 0),
    };
  };

  return { add, get: () => total };
};
