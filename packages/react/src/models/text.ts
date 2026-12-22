import type { CSSProperties, ReactNode } from 'react';

import type { Filter, Match } from '@drennae-slova/core';

export type ProfanityTextMode = 'censor' | 'highlight';

type StyledTextProps = {
  mode?: ProfanityTextMode;
  className?: string;
  style?: CSSProperties;
  censoredLabel?: string;
  renderMatch?: never;
};

type CustomTextProps = {
  renderMatch: (match: Match) => ReactNode;
  mode?: never;
  className?: never;
  style?: never;
  censoredLabel?: never;
};

export type ProfanityTextProps = {
  text: string;
  filter?: Filter;
} & (StyledTextProps | CustomTextProps);
