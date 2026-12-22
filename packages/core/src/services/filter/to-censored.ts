import type { FilterConfig, Match } from '../../models/index.js';

export const toCensored = (
  match: Omit<Match, 'censored'>,
  censorWith: NonNullable<FilterConfig['censorWith']>,
): string => {
  if (typeof censorWith === 'function') {
    return censorWith(match);
  }

  const isSymbol = Array.from(censorWith).length === 1;

  return isSymbol
    ? censorWith.repeat(Array.from(match.word).length)
    : censorWith;
};
