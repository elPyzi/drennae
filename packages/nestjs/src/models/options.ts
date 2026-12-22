import type {
  InjectionToken,
  ModuleMetadata,
  OptionalFactoryDependency,
} from '@nestjs/common';

import type { AiConfig, ModerationEvent } from '@drennae-slova/ai';
import type { FilterConfig } from '@drennae-slova/core';

export type ProfanityFilterOptions = Partial<FilterConfig>;

type RulesOptions = {
  filter?: ProfanityFilterOptions;
  mode?: 'native';
  ai?: never;
  onResult?: never;
};

type AiOptions = {
  filter?: ProfanityFilterOptions;
  mode?: 'ai' | 'hybrid';
  ai: AiConfig;
  onResult?: (event: ModerationEvent) => void | Promise<void>;
};

export type ProfanityModuleOptions = RulesOptions | AiOptions;

export type ProfanityModuleAsyncOptions<Deps extends unknown[] = never[]> =
  Pick<ModuleMetadata, 'imports'> & {
    inject?: (InjectionToken | OptionalFactoryDependency)[];
    useFactory: (
      ...deps: Deps
    ) => ProfanityModuleOptions | Promise<ProfanityModuleOptions>;
  };
