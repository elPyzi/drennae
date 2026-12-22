import { MASK_SYMBOLS } from '../../constants/index.js';
import { escapeRegExp } from '../../libs/text/index.js';

const WORD = '\\p{L}\\p{M}\\p{N}\\p{Cf}';
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;
const PUNCTUATION = /\p{P}/u;

const toClass = (symbols: string[]): string =>
  symbols.map((symbol) => escapeRegExp(symbol)).join('');

export const compileToken = (similarChars: Record<string, string>): RegExp => {
  const symbols = Object.keys(similarChars).filter(
    (char) => !LETTER_OR_DIGIT.test(char),
  );
  const punctuation = symbols.filter((symbol) => PUNCTUATION.test(symbol));
  const others = symbols.filter((symbol) => !PUNCTUATION.test(symbol));
  const word = `[${WORD}${MASK_SYMBOLS}${toClass(others)}]`;

  if (punctuation.length === 0) {
    return new RegExp(`${word}+`, 'gu');
  }

  return new RegExp(
    `(?:${word}|[${toClass(punctuation)}](?=[\\p{L}\\p{N}]))+`,
    'gu',
  );
};
