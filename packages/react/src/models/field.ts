import type { ComponentPropsWithoutRef, ReactElement } from 'react';

import type { Filter, Match } from '@drennae-slova/core';

export type FieldElement = HTMLInputElement | HTMLTextAreaElement;

export type FieldCheckOn = 'input' | 'blur';

export type FieldOptions = {
  filter?: Filter;
  checkOn?: FieldCheckOn;
  onProfanity?: (matches: Match[]) => void;
  message?: string;
};

export type FieldSlotProps =
  | { children?: ReactElement; render?: never }
  | { children?: never; render?: ReactElement };

export type ProfanityInputProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'children'
> &
  FieldOptions &
  FieldSlotProps;

export type ProfanityTextareaProps = Omit<
  ComponentPropsWithoutRef<'textarea'>,
  'children'
> &
  FieldOptions &
  FieldSlotProps;
