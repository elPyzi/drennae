import { mapChars, normalizeWord } from '../../libs/text/index.js';
import { validateLanguage } from '../../libs/validation/index.js';
import type {
  CompiledLanguage,
  DetectConfig,
  Language,
  ProfanityLevel,
  Root,
} from '../../models/index.js';

import { compilePatterns } from './compile-patterns.js';
import { compileToken } from './compile-token.js';

type CompileOptions = {
  level: ProfanityLevel;
  detect: Required<DetectConfig>;
  extraRoots: readonly Root[];
  ignoreWords: readonly string[];
};

const STEM_MARK = '*';

export const compileLanguage = (
  language: Language,
  { level, detect, extraRoots, ignoreWords }: CompileOptions,
): CompiledLanguage => {
  const roots = [...language.roots, ...extraRoots];

  validateLanguage(language, roots);

  const letterVariants = new Map(Object.entries(language.letterVariants ?? {}));
  const similarChars = detect.similarChars ? language.similarChars : {};
  const translit = Object.entries(
    detect.translit ? (language.translit ?? {}) : {},
  );
  const prepare = (word: string) =>
    mapChars(normalizeWord(word), letterVariants);
  const exceptions = [...language.exceptions, ...ignoreWords];
  const stems = exceptions.filter((word) => word.endsWith(STEM_MARK));
  const words = exceptions.filter((word) => !word.endsWith(STEM_MARK));
  const ownText = roots.map(({ root }) => prepare(root)).join('');

  return {
    code: language.code,
    token: compileToken(similarChars),
    ownLetters: new Set(ownText),
    letterVariants,
    similarChars: new Map(Object.entries(similarChars)),
    translit: new Map(translit),
    translitMaxLength: Math.max(1, ...translit.map(([key]) => key.length)),
    exceptions: new Set(words.map((word) => prepare(word))),
    exceptionStems: stems.map((stem) => prepare(stem.slice(0, -1))),
    patterns: compilePatterns(language, roots, level, {
      letterVariants,
      isRepeated: detect.repeated,
    }),
  };
};
