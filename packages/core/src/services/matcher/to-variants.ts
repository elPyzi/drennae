import { mapChars, transliterate } from '../../libs/text/index.js';
import type { CompiledLanguage } from '../../models/index.js';

const LETTER = /\p{L}/u;

export const toVariants = (
  word: string,
  language: CompiledLanguage,
): string[] => {
  const { ownLetters, similarChars, translit, translitMaxLength } = language;
  const folded = mapChars(word, language.letterVariants);
  const chars = Array.from(folded);
  const hasOwnLetter = chars.some((char) => ownLetters.has(char));

  if (hasOwnLetter) {
    const mapped = mapChars(folded, similarChars);

    return mapped === folded ? [folded] : [folded, mapped];
  }

  const hasLetter = LETTER.test(folded);

  if (!hasLetter) {
    return [];
  }

  const isFullySimilar = chars.every((char) => similarChars.has(char));
  const variants = isFullySimilar ? [mapChars(folded, similarChars)] : [];

  if (translit.size > 0) {
    variants.push(transliterate(folded, translit, translitMaxLength));
  }

  return variants;
};
