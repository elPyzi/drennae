import { Inject, Injectable } from '@nestjs/common';

import type {
  Match,
  ModerationOptions,
  ModerationResult,
  TextPart,
} from '@drennae-slova/core';

import { PROFANITY_ENGINE } from './constants/index.js';
import type { ProfanityEngine } from './models/index.js';

@Injectable()
export class ProfanityService {
  constructor(
    @Inject(PROFANITY_ENGINE) private readonly engine: ProfanityEngine,
  ) {}

  isProfane(text: string): boolean {
    return this.engine.filter.check(text);
  }

  find(text: string): Match[] {
    return this.engine.filter.find(text);
  }

  split(text: string): TextPart[] {
    return this.engine.filter.split(text);
  }

  censor(text: string): string {
    return this.engine.filter.censor(text);
  }

  moderate(
    text: string,
    options?: ModerationOptions,
  ): Promise<ModerationResult> {
    return this.engine.moderator.check(text, options);
  }

  moderateMany(
    texts: readonly string[],
    options?: ModerationOptions,
  ): Promise<ModerationResult[]> {
    return this.engine.moderator.checkMany(texts, options);
  }
}
