import type { ProfanityCheck } from '@drennae-slova/class-validator';
import type { Filter, Moderator } from '@drennae-slova/core';

export type ProfanityEngine = {
  filter: Filter;
  moderator: Moderator;
  check: ProfanityCheck;
};
