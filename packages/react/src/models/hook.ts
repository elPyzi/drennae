import type {
  Match,
  ModerationResult,
  ModerationSource,
} from '@drennae-slova/core';

import type { AiConfig, AiModeration, NativeModeration } from './moderation.js';

export type UseProfanityOptions = (
  | NativeModeration
  | AiModeration<AiConfig>
) & {
  describedBy?: string;
};

export type ProfanityStatus = 'idle' | 'checking' | 'done' | 'error';

export type ProfanityFieldProps = {
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
  onBlur: () => void;
};

export type ProfanityErrorProps = {
  id: string;
  role: 'alert';
};

export type UseProfanityResult = {
  isProfane: boolean;
  source: ModerationSource | null;
  matches: Match[];
  censored: string;
  category: string | null;
  status: ProfanityStatus;
  check: () => Promise<ModerationResult>;
  fieldProps: ProfanityFieldProps;
  errorProps: ProfanityErrorProps;
};
