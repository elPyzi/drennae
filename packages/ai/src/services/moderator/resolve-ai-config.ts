import {
  DEFAULT_CATEGORIES,
  DEFAULT_CONCURRENCY,
  DEFAULT_MAX_LENGTH,
  DEFAULT_TIMEOUT_MS,
  MAX_TIMER_MS,
  THREAT_CATEGORY,
} from '../../constants/index.js';
import {
  validateCategories,
  validatePositiveInteger,
} from '../../libs/validation/index.js';
import type { AiConfig } from '../../models/index.js';
import { createMemoryCache } from '../cache/index.js';
import { isDrennaeModel } from '../drennae-model/index.js';

export type ResolvedAiConfig = Required<AiConfig>;

export const resolveAiConfig = ({
  model,
  categories = DEFAULT_CATEGORIES,
  instructions = '',
  timeoutMs = DEFAULT_TIMEOUT_MS,
  onError = 'native',
  maxLength = DEFAULT_MAX_LENGTH,
  cache = createMemoryCache(),
  concurrency = DEFAULT_CONCURRENCY,
}: AiConfig): ResolvedAiConfig => {
  validateCategories(categories);
  validatePositiveInteger('timeoutMs', timeoutMs, MAX_TIMER_MS);
  validatePositiveInteger('maxLength', maxLength);
  validatePositiveInteger('concurrency', concurrency);

  const ownCategories = isDrennaeModel(model) ? [THREAT_CATEGORY] : categories;

  return {
    model,
    categories: [...new Set(ownCategories)],
    instructions,
    timeoutMs,
    onError,
    maxLength,
    cache,
    concurrency,
  };
};
