export { IsNotProfane } from './decorators/index.js';
export { ProfanityModule } from './profanity.module.js';
export { ProfanityService } from './profanity.service.js';
export type {
  ProfanityFilterOptions,
  ProfanityModuleAsyncOptions,
  ProfanityModuleOptions,
} from './models/index.js';
export type { IsNotProfaneOptions } from '@drennae-slova/class-validator';
export { be, createFilter, en, isProfane, ru } from '@drennae-slova/core';
export type {
  DetectConfig,
  Filter,
  FilterConfig,
  Language,
  Match,
  ModerationMode,
  ModerationOptions,
  ModerationResult,
  Moderator,
  ProfanityLevel,
  Root,
  TextPart,
} from '@drennae-slova/core';
