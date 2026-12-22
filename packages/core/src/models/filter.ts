import type { Language, ProfanityLevel, Root } from './language.js';
import type { Match, TextPart } from './match.js';
export type DetectConfig = {
  similarChars?: boolean;
  translit?: boolean;
  spaced?: boolean;
  masked?: boolean;
  repeated?: boolean;
};

export type FilterConfig<TCode extends string = string> = {
  languages: Language<TCode>[];
  level?: ProfanityLevel;
  detect?: DetectConfig;
  ignoreWords?: string[];
  extraRoots?: Partial<Record<TCode, Root[]>>;
  censorWith?: string | ((match: Omit<Match, 'censored'>) => string);
};

export type Filter = {
  check: (text: string) => boolean;
  find: (text: string) => Match[];
  split: (text: string) => TextPart[];
  censor: (text: string) => string;
};
