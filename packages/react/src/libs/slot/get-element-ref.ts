import type { ReactElement, Ref } from 'react';

const isRef = (value: unknown): value is Ref<unknown> =>
  typeof value === 'function' ||
  (typeof value === 'object' && value !== null && 'current' in value);

const getPlainRef = (target: object): unknown =>
  Object.getOwnPropertyDescriptor(target, 'ref')?.value;

export const getElementRef = (
  element: ReactElement<object>,
): Ref<unknown> | undefined => {
  const ref = getPlainRef(element.props) ?? getPlainRef(element);
  const hasRef = isRef(ref);

  return hasRef ? ref : undefined;
};
