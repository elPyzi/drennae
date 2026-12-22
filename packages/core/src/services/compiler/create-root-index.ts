import { MASK_SYMBOLS } from '../../constants/index.js';
import { createLazy } from '../../libs/lazy/index.js';
import { squeezeRepeats } from '../../libs/text/index.js';

import type { RootNode } from './root-tree.js';
import { createRootTree } from './root-tree.js';

type RootEntry<T> = readonly [root: string, value: T];

export type RootIndex<T> = {
  find: (word: string) => T[];
  findMasked: (word: string) => T[];
};

const isMask = (symbol: string): boolean =>
  symbol !== '' && MASK_SYMBOLS.includes(symbol);

export const createRootIndex = <T>(
  roots: readonly RootEntry<T>[],
  maxMaskedStart: number,
): RootIndex<T> => {
  const tree = createRootTree(
    roots.map(([root, value]) => [squeezeRepeats(root), value]),
  );
  const getMaskedTree = createLazy(() => createRootTree(roots));

  const find = (word: string): T[] => {
    const squeezed = squeezeRepeats(word);
    const found: T[] = [];

    for (let start = 0; start < squeezed.length; start += 1) {
      let position = start;
      let node = tree.children.get(squeezed.charAt(position));

      while (node !== undefined) {
        found.push(...node.values);
        position += 1;
        node = node.children.get(squeezed.charAt(position));
      }
    }

    return found;
  };

  const findMasked = (word: string): T[] => {
    const found = new Set<T>();
    const lastStart = Math.min(word.length - 1, maxMaskedStart);

    const visit = (
      node: RootNode<T>,
      position: number,
      hasLetter: boolean,
    ): void => {
      if (hasLetter) {
        node.values.forEach((value) => found.add(value));
      }

      const symbol = word.charAt(position);

      if (isMask(symbol)) {
        node.children.forEach((child) => visit(child, position + 1, hasLetter));
        return;
      }

      const child = node.children.get(symbol);

      if (child !== undefined) {
        visit(child, position + 1, true);
      }

      if (symbol !== '' && symbol === node.letter) {
        visit(node, position + 1, hasLetter);
      }
    };

    for (let start = 0; start <= lastStart; start += 1) {
      visit(getMaskedTree(), start, false);
    }

    return [...found];
  };

  return { find, findMasked };
};
