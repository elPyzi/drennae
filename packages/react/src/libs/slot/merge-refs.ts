import type { Ref } from 'react';

const attachRef = (
  ref: Ref<unknown> | undefined,
  node: unknown,
): (() => void) => {
  if (typeof ref === 'function') {
    const cleanup = ref(node);

    return typeof cleanup === 'function' ? cleanup : () => ref(null);
  }

  if (ref) {
    ref.current = node;

    return () => {
      ref.current = null;
    };
  }

  return () => undefined;
};

export const mergeRefs = (
  ...refs: (Ref<unknown> | undefined)[]
): ((node: unknown) => void) => {
  let cleanups: (() => void)[] = [];

  return (node) => {
    for (const cleanup of cleanups) {
      cleanup();
    }

    cleanups =
      node === null || node === undefined
        ? []
        : refs.map((ref) => attachRef(ref, node));
  };
};
