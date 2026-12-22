import type { Language, Root } from '../../models/index.js';

export const validateLanguage = (
  language: Language,
  roots: readonly Root[],
): void => {
  if (language.code === '') {
    throw new TypeError('Language code must not be empty');
  }

  const hasEmptyRoot = roots.some(({ root }) => root.trim() === '');

  if (hasEmptyRoot) {
    throw new TypeError(`Language "${language.code}" has an empty root`);
  }

  const hasEmptyEndings = roots.some(({ endings }) => endings?.length === 0);

  if (hasEmptyEndings) {
    throw new TypeError(
      `Language "${language.code}" has a root with an empty endings list`,
    );
  }
};
