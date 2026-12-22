import {
  MAX_SPACED_LETTERS,
  MIN_SPACED_LETTERS,
} from '../../constants/index.js';
import { groupSpaced, splitTokens, trimToken } from '../../libs/text/index.js';
import type {
  CompiledLanguage,
  DetectConfig,
  Match,
  ProfanityLevel,
  Token,
} from '../../models/index.js';

import { createWordCache } from './create-word-cache.js';
import { hasProfaneBeginning, matchWord } from './match-word.js';

type FoundMatch = Omit<Match, 'censored'>;

type Finder = (text: string) => FoundMatch[];

const findSpaced = (
  text: string,
  group: Token[],
  language: CompiledLanguage,
): FoundMatch[] => {
  const found: FoundMatch[] = [];
  let index = 0;

  while (index <= group.length - MIN_SPACED_LETTERS) {
    let size = Math.min(MAX_SPACED_LETTERS, group.length - index);
    const longest = group
      .slice(index, index + size)
      .map((letter) => letter.text)
      .join('');
    const isSuspicious = hasProfaneBeginning(longest, language);

    if (!isSuspicious) {
      index += 1;
      continue;
    }

    let level: ProfanityLevel | undefined;

    while (level === undefined && size >= MIN_SPACED_LETTERS) {
      const letters = group.slice(index, index + size);
      const word = letters.map((letter) => letter.text).join('');

      level = matchWord(word, language, false);
      size -= level === undefined ? 1 : 0;
    }

    const first = group[index];
    const last = group[index + size - 1];

    if (level === undefined || first === undefined || last === undefined) {
      index += 1;
      continue;
    }

    const { start } = first;
    const { end } = last;

    found.push({
      word: text.slice(start, end),
      start,
      end,
      language: language.code,
      level,
    });
    index += size;
  }

  return found;
};

const findToken = (
  token: Token,
  code: string,
  match: (word: string) => ProfanityLevel | undefined,
): FoundMatch[] => {
  const trimmed = trimToken(token);
  const candidates = trimmed.text === token.text ? [token] : [trimmed, token];

  for (const { text, start, end } of candidates) {
    const level = match(text);

    if (level) {
      return [{ word: text, start, end, language: code, level }];
    }
  }

  return [];
};

export const createFinder = (
  language: CompiledLanguage,
  detect: Required<DetectConfig>,
): Finder => {
  const match = createWordCache((word) =>
    matchWord(word, language, detect.masked),
  );

  return (text) => {
    const tokens = splitTokens(text, language.token);
    const words = tokens.flatMap((token) =>
      findToken(token, language.code, match),
    );
    const groups = detect.spaced ? groupSpaced(text, tokens) : [];
    const spaced = groups.flatMap((group) => findSpaced(text, group, language));

    return [...words, ...spaced];
  };
};
