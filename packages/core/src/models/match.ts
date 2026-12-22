import type { ProfanityLevel } from './language.js';

export type Match = {
  word: string;
  censored: string;
  start: number;
  end: number;
  language: string;
  level: ProfanityLevel;
};

export type TextPart = {
  text: string;
  match?: Match;
};
