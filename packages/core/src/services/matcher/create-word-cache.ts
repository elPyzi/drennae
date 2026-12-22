import {
  MAX_CACHED_WORD_LENGTH,
  MAX_CACHED_WORDS,
} from '../../constants/index.js';
import type { ProfanityLevel } from '../../models/index.js';

type MatchWord = (word: string) => ProfanityLevel | undefined;

export const createWordCache = (match: MatchWord): MatchWord => {
  const levels = new Map<string, ProfanityLevel | null>();

  return (word) => {
    const saved = levels.get(word);

    if (saved !== undefined) {
      return saved ?? undefined;
    }

    const level = match(word);

    if (word.length > MAX_CACHED_WORD_LENGTH) {
      return level;
    }

    if (levels.size >= MAX_CACHED_WORDS) {
      levels.clear();
    }

    levels.set(word, level ?? null);

    return level;
  };
};
