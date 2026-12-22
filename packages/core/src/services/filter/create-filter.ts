import { DEFAULT_CENSOR, DEFAULT_DETECT } from '../../constants/index.js';
import type {
  Filter,
  FilterConfig,
  Match,
  TextPart,
} from '../../models/index.js';
import { compileLanguage } from '../compiler/index.js';
import { createFinder } from '../matcher/index.js';

import { toCensored } from './to-censored.js';

export const createFilter = <TCode extends string>({
  languages,
  level = 'strong',
  detect,
  ignoreWords = [],
  extraRoots,
  censorWith = DEFAULT_CENSOR,
}: FilterConfig<TCode>): Filter => {
  if (languages.length === 0) {
    throw new TypeError('Pass at least one language');
  }

  const detectConfig = { ...DEFAULT_DETECT, ...detect };
  const finders = languages.map((language) => {
    const compiled = compileLanguage(language, {
      level,
      detect: detectConfig,
      extraRoots: extraRoots?.[language.code] ?? [],
      ignoreWords,
    });

    return createFinder(compiled, detectConfig);
  });

  const check = (text: string): boolean =>
    finders.some((findMatches) => findMatches(text).length > 0);

  const find = (text: string): Match[] => {
    const found = finders
      .flatMap((findMatches) => findMatches(text))
      .toSorted((first, second) => first.start - second.start);
    const matches: Match[] = [];

    for (const match of found) {
      const previousEnd = matches.at(-1)?.end ?? 0;

      if (match.start >= previousEnd) {
        matches.push({ ...match, censored: toCensored(match, censorWith) });
      }
    }

    return matches;
  };

  const split = (text: string): TextPart[] => {
    const parts: TextPart[] = [];
    let position = 0;

    for (const match of find(text)) {
      parts.push(
        { text: text.slice(position, match.start) },
        { text: match.word, match },
      );
      position = match.end;
    }

    parts.push({ text: text.slice(position) });

    return parts.filter((part) => part.text !== '');
  };

  const censor = (text: string): string =>
    split(text)
      .map((part) => part.match?.censored ?? part.text)
      .join('');

  return { check, find, split, censor };
};
