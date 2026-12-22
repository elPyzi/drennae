import {
  MASK_SYMBOLS,
  MAX_LETTER_REPEATS,
  MAX_PREFIXES,
} from '../../constants/index.js';
import { createLazy } from '../../libs/lazy/index.js';
import {
  escapeRegExp,
  mapChars,
  normalizeWord,
} from '../../libs/text/index.js';
import type {
  CompiledPattern,
  Language,
  ProfanityLevel,
  Root,
} from '../../models/index.js';

import { createRootIndex } from './create-root-index.js';

type CompiledRoot = {
  getWord: () => RegExp;
  getMasked: () => RegExp;
  getBeginning: () => RegExp;
};

type PatternOptions = {
  letterVariants: ReadonlyMap<string, string>;
  isRepeated: boolean;
};

type PrefixGroup = {
  prefixes: readonly string[];
  roots: Root[];
};

const MASK = `[${MASK_SYMBOLS}]`;
const LEVELS: ProfanityLevel[] = ['strong', 'mild'];

const toLetters = (
  text: string,
  { letterVariants }: Pick<PatternOptions, 'letterVariants'>,
): string => mapChars(normalizeWord(text), letterVariants);

const toSource = (
  text: string,
  options: PatternOptions,
  isMasked: boolean,
): string => {
  const quantifier = options.isRepeated ? '+' : '';
  const letters = toLetters(text, options);

  return Array.from(letters, (letter) => {
    const source = `${escapeRegExp(letter)}${quantifier}`;

    return isMasked ? `(?:${source}|${MASK})` : source;
  }).join('');
};

const toRootSource = (
  { root, endings }: Root,
  options: PatternOptions,
  isMasked: boolean,
  endMark: string,
): string => {
  const guard = isMasked ? `(?!${MASK}{${root.length}})` : '';
  const start = `${guard}${toSource(root, options, isMasked)}`;

  if (endings === undefined) {
    return start;
  }

  const sources = endings.map((ending) => toSource(ending, options, isMasked));

  return `${start}(?:${sources.join('|')})${endMark}`;
};

const groupByPrefixes = (
  language: Language,
  roots: readonly Root[],
): PrefixGroup[] => {
  const groups = new Map<string, PrefixGroup>();

  for (const root of roots) {
    const prefixes = root.prefixes ?? language.prefixes;
    const key = prefixes.join('|');
    const group = groups.get(key) ?? { prefixes, roots: [] };

    group.roots.push(root);
    groups.set(key, group);
  }

  return [...groups.values()];
};

const toPrefixSource = (
  prefixes: readonly string[],
  options: PatternOptions,
): string => {
  const sources = prefixes.map((prefix) => toSource(prefix, options, false));

  return sources.length > 0
    ? `(?:${sources.join('|')}){0,${MAX_PREFIXES}}`
    : '';
};

const compileRoot = (
  root: Root,
  prefixSource: string,
  options: PatternOptions,
): CompiledRoot => {
  const compile = (isMasked: boolean, endMark: string) =>
    new RegExp(
      `^${prefixSource}${toRootSource(root, options, isMasked, endMark)}`,
      'u',
    );

  return {
    getWord: createLazy(() => compile(false, '$')),
    getMasked: createLazy(() => compile(true, '$')),
    getBeginning: createLazy(() => compile(false, '')),
  };
};

const compileLevel = (
  level: ProfanityLevel,
  groups: readonly PrefixGroup[],
  options: PatternOptions,
): CompiledPattern => {
  const prefixLengths = groups.flatMap(({ prefixes }) =>
    prefixes.map(({ length }) => length),
  );
  const maxMaskedStart =
    Math.max(0, ...prefixLengths) * MAX_PREFIXES * MAX_LETTER_REPEATS;
  const roots = groups.flatMap(({ prefixes, roots: groupRoots }) => {
    const prefixSource = toPrefixSource(prefixes, options);

    return groupRoots.map((root) => {
      const letters = toLetters(root.root, options);

      return [letters, compileRoot(root, prefixSource, options)] as const;
    });
  });
  const { find, findMasked } = createRootIndex(roots, maxMaskedStart);

  return {
    level,
    hasWord: (word) => find(word).some(({ getWord }) => getWord().test(word)),
    hasMasked: (word) =>
      findMasked(word).some(({ getMasked }) => getMasked().test(word)),
    hasBeginning: (word) =>
      find(word).some(({ getBeginning }) => getBeginning().test(word)),
  };
};

export const compilePatterns = (
  language: Language,
  roots: readonly Root[],
  level: ProfanityLevel,
  options: PatternOptions,
): CompiledPattern[] => {
  const levels = LEVELS.slice(0, LEVELS.indexOf(level) + 1);

  return levels.flatMap((current) => {
    const levelRoots = roots.filter((root) => root.level === current);

    if (levelRoots.length === 0) {
      return [];
    }

    return [
      compileLevel(current, groupByPrefixes(language, levelRoots), options),
    ];
  });
};
