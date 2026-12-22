import type { ModerationUsage } from './event.js';

export type Verdict = {
  isProfane: boolean;
  category: string | null;
};

export type AiAnswer = {
  verdict: Verdict | undefined;
  isCached: boolean;
  usage?: ModerationUsage;
};
