import type { Token } from '../../models/index.js';

const CLEAN_EDGES = /^\p{L}(?:.*[\p{L}\p{M}])?$/su;
const LETTER = /\p{L}/u;
const LETTER_OR_MARK = /[\p{L}\p{M}]/u;

export const trimToken = (token: Token): Token => {
  const { text, start } = token;
  const hasCleanEdges = CLEAN_EDGES.test(text);

  if (hasCleanEdges) {
    return token;
  }

  const chars = Array.from(text);
  const first = chars.findIndex((char) => LETTER.test(char));

  if (first === -1) {
    return { text: '', start, end: start };
  }

  const last = chars.findLastIndex((char) => LETTER_OR_MARK.test(char));
  const trimmed = chars.slice(first, last + 1).join('');
  const trimmedStart = start + chars.slice(0, first).join('').length;

  return {
    text: trimmed,
    start: trimmedStart,
    end: trimmedStart + trimmed.length,
  };
};
