import { MIN_SPACED_LETTERS } from '../../constants/index.js';
import type { Token } from '../../models/index.js';

const SEPARATOR = /^[\s.,_\-+~/|]{1,3}$/u;
const SINGLE_LETTER = /^\p{L}\p{M}*$/u;

export const groupSpaced = (text: string, tokens: Token[]): Token[][] => {
  const groups: Token[][] = [];
  let group: Token[] = [];

  for (const token of tokens) {
    const previous = group.at(-1);
    const isSingle = SINGLE_LETTER.test(token.text);
    const isJoined =
      previous === undefined ||
      SEPARATOR.test(text.slice(previous.end, token.start));

    if (isSingle && isJoined) {
      group.push(token);
      continue;
    }

    groups.push(group);
    group = isSingle ? [token] : [];
  }

  groups.push(group);

  return groups.filter(({ length }) => length >= MIN_SPACED_LETTERS);
};
