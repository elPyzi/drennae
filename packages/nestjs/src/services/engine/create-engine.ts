import { be, createFilter, en, ru } from '@drennae-slova/core';

import type {
  ProfanityEngine,
  ProfanityModuleOptions,
} from '../../models/index.js';

import { createRulesModerator } from './create-rules-moderator.js';
import { loadAi } from './load-ai.js';

export const createEngine = async ({
  filter: filterOptions,
  mode,
  ai,
  onResult,
}: ProfanityModuleOptions): Promise<ProfanityEngine> => {
  const filter = createFilter({ languages: [ru, be, en], ...filterOptions });

  const isAiMode = mode !== undefined && mode !== 'native';

  if (ai === undefined && isAiMode) {
    throw new TypeError('Modes "ai" and "hybrid" need the ai config');
  }

  if (ai === undefined) {
    return {
      filter,
      moderator: createRulesModerator(filter),
      check: { filter },
    };
  }

  const { createModerator, isDrennaeModel } = await loadAi();
  const moderator = createModerator({ mode, ai, filter, onResult });

  if (isDrennaeModel(ai.model)) {
    await ai.model.load();

    return { filter, moderator, check: { filter } };
  }

  return { filter, moderator, check: { moderator } };
};
