import type { Match } from './match.js';

export type ModerationMode = 'native' | 'ai' | 'hybrid';

export type ModerationSource = 'rules' | 'ai';

export type ModerationResult = {
  isProfane: boolean;
  source: ModerationSource | null;
  matches: Match[];
  category: string | null;
  status: 'done' | 'error';
};

export type ModerationOptions = {
  signal?: AbortSignal;
};

export type Moderator = {
  check: (
    text: string,
    options?: ModerationOptions,
  ) => Promise<ModerationResult>;
  checkMany: (
    texts: readonly string[],
    options?: ModerationOptions,
  ) => Promise<ModerationResult[]>;
};
