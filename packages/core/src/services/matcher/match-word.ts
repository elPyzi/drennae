import { MASK_SYMBOLS, MIN_MASKED_LETTERS } from '../../constants/index.js';
import { mapChars, normalizeWord } from '../../libs/text/index.js';
import type {
  CompiledLanguage,
  CompiledPattern,
  ProfanityLevel,
} from '../../models/index.js';

import { toVariants } from './to-variants.js';

const MASK = new RegExp(`[${MASK_SYMBOLS}]`, 'gu');

const isException = (word: string, language: CompiledLanguage): boolean =>
  language.exceptions.has(word) ||
  language.exceptionStems.some((stem) => word.startsWith(stem));

const findLevel = (
  word: string,
  variants: string[],
  language: CompiledLanguage,
  hasProfanity: (pattern: CompiledPattern, word: string) => boolean,
): ProfanityLevel | undefined => {
  const level = language.patterns.find((pattern) =>
    variants.some((variant) => hasProfanity(pattern, variant)),
  )?.level;

  if (level === undefined) {
    return undefined;
  }

  const folded = mapChars(word, language.letterVariants);
  const hasOwnLetter = Array.from(folded).some((char) =>
    language.ownLetters.has(char),
  );

  if (level === 'mild' && !hasOwnLetter) {
    return undefined;
  }

  const forms = [folded, ...variants];
  const hasException = forms.some((form) => isException(form, language));

  return hasException ? undefined : level;
};

export const matchWord = (
  text: string,
  language: CompiledLanguage,
  isMaskDetected: boolean,
): ProfanityLevel | undefined => {
  const word = normalizeWord(text);
  const letters = word.replace(MASK, '');
  const maskCount = word.length - letters.length;

  if (maskCount === 0) {
    return findLevel(
      word,
      toVariants(word, language),
      language,
      (pattern, variant) => pattern.hasWord(variant),
    );
  }

  const hasLeadingMask = MASK_SYMBOLS.includes(word.charAt(0));
  const isReadable =
    letters.length >= MIN_MASKED_LETTERS && letters.length >= maskCount;

  if (!isMaskDetected || !isReadable) {
    return undefined;
  }

  const level = findLevel(
    letters,
    toVariants(letters, language),
    language,
    (pattern, variant) => pattern.hasWord(variant),
  );

  if (level !== undefined || hasLeadingMask) {
    return level;
  }

  return findLevel(
    word,
    toVariants(word, language),
    language,
    (pattern, variant) => pattern.hasMasked(variant),
  );
};

export const hasProfaneBeginning = (
  text: string,
  language: CompiledLanguage,
): boolean => {
  const variants = toVariants(normalizeWord(text), language);

  return language.patterns.some(({ hasBeginning }) =>
    variants.some((word) => hasBeginning(word)),
  );
};
