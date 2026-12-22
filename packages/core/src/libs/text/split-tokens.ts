import type { Token } from '../../models/index.js';

export const splitTokens = (text: string, pattern: RegExp): Token[] =>
  Array.from(text.matchAll(pattern), (match) => ({
    text: match[0],
    start: match.index,
    end: match.index + match[0].length,
  }));
