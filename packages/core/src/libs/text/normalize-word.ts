import { MAX_LETTER_REPEATS } from '../../constants/index.js';

const INVISIBLE = /[\p{M}\p{Cf}]/gu;
const LONG_REPEAT = new RegExp(`(.)\\1{${MAX_LETTER_REPEATS},}`, 'gu');

export const normalizeWord = (word: string): string =>
  word
    .normalize('NFKC')
    .toLowerCase()
    .replace(INVISIBLE, '')
    .replace(LONG_REPEAT, (_, char: string) => char.repeat(MAX_LETTER_REPEATS));
