export type RootNode<T> = {
  letter: string;
  children: Map<string, RootNode<T>>;
  values: T[];
};

const createNode = <T>(letter: string): RootNode<T> => ({
  letter,
  children: new Map(),
  values: [],
});

const addRoot = <T>(tree: RootNode<T>, root: string, value: T): void => {
  let node = tree;

  for (const letter of root.split('')) {
    const next = node.children.get(letter) ?? createNode<T>(letter);

    node.children.set(letter, next);
    node = next;
  }

  node.values.push(value);
};

export const createRootTree = <T>(
  roots: readonly (readonly [root: string, value: T])[],
): RootNode<T> => {
  const tree = createNode<T>('');

  for (const [root, value] of roots) {
    addRoot(tree, root, value);
  }

  return tree;
};
