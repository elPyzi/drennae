import type { Match } from '@drennae-slova/core';

export const censorText = (text: string, matches: Match[]): string => {
  const parts: string[] = [];
  let position = 0;

  for (const { start, end, censored } of matches) {
    parts.push(text.slice(position, start), censored);
    position = end;
  }

  parts.push(text.slice(position));

  return parts.join('');
};
