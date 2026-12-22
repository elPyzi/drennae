import type { Language } from '../../models/index.js';

import { LETTER_VARIANTS, SIMILAR_CHARS, TRANSLIT } from './chars.js';
import { EXCEPTIONS } from './exceptions.js';
import { PREFIXES } from './prefixes.js';
import { ROOTS } from './roots.js';

export const be: Language<'be'> = {
  code: 'be',
  prefixes: PREFIXES,
  roots: ROOTS,
  exceptions: EXCEPTIONS,
  letterVariants: LETTER_VARIANTS,
  similarChars: SIMILAR_CHARS,
  translit: TRANSLIT,
};
