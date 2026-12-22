import type { LanguageModel } from 'ai';

import type { Filter } from '@drennae-slova/core';

import type { ModerationCache } from './cache.js';
import type { DrennaeModel } from './drennae.js';
import type { ModerationEvent } from './event.js';

export type ErrorPolicy = 'allow' | 'block' | 'native';

export type AiConfig = {
  model: LanguageModel | DrennaeModel;
  categories?: readonly string[];
  instructions?: string;
  timeoutMs?: number;
  onError?: ErrorPolicy;
  maxLength?: number;
  cache?: ModerationCache | false;
  concurrency?: number;
};

type CommonConfig = {
  filter?: Filter;
  onResult?: (event: ModerationEvent) => void | Promise<void>;
};

export type NativeModeratorConfig = CommonConfig & {
  mode?: 'native';
  ai?: never;
};

export type AiModeratorConfig = CommonConfig & {
  mode?: 'ai' | 'hybrid';
  ai: AiConfig;
};

export type ModeratorConfig = NativeModeratorConfig | AiModeratorConfig;
