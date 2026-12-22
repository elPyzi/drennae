import type { Match } from '@drennae-slova/core';

export const isSameMatches = (first: Match[], second: Match[]): boolean =>
  first.length === second.length &&
  first.every((match, index) => {
    const other = second[index];

    return (
      match.word === other?.word &&
      match.start === other.start &&
      match.level === other.level &&
      match.language === other.language
    );
  });
