import type { ValidationOptions } from 'class-validator';

import type { Filter, Moderator } from '@drennae-slova/core';

export type ProfanityCheck =
  | { filter?: Filter; moderator?: never }
  | { filter?: never; moderator: Pick<Moderator, 'check'> };

export type IsNotProfaneOptions = ValidationOptions & ProfanityCheck;

export type IsNotProfaneDecorator = (
  options?: IsNotProfaneOptions,
) => PropertyDecorator;
