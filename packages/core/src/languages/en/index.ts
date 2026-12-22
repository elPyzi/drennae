import type { Language } from '../../models/index.js';

import { SIMILAR_CHARS } from './chars.js';
import { EXCEPTIONS } from './exceptions.js';
import { PREFIXES } from './prefixes.js';
import { ROOTS } from './roots.js';

export const en: Language<'en'> = {
  code: 'en',
  prefixes: PREFIXES,
  roots: ROOTS,
  exceptions: EXCEPTIONS,
  similarChars: SIMILAR_CHARS,
};
