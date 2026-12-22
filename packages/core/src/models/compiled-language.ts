import type { ProfanityLevel } from './language.js';

export type CompiledPattern = {
  level: ProfanityLevel;
  hasWord: (word: string) => boolean;
  hasMasked: (word: string) => boolean;
  hasBeginning: (word: string) => boolean;
};

export type CompiledLanguage = {
  code: string;
  token: RegExp;
  ownLetters: ReadonlySet<string>;
  letterVariants: ReadonlyMap<string, string>;
  similarChars: ReadonlyMap<string, string>;
  translit: ReadonlyMap<string, string>;
  translitMaxLength: number;
  exceptions: ReadonlySet<string>;
  exceptionStems: readonly string[];
  patterns: readonly CompiledPattern[];
};
