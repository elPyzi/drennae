import type { ReactElement } from 'react';
import { Fragment, isValidElement } from 'react';

import type { AnyProps } from './merge-props.js';

type Slot = {
  children?: unknown;
  render?: unknown;
};

const isEmpty = (value: unknown): boolean =>
  value === undefined || value === null || typeof value === 'boolean';

export const getSlotElement = (
  name: string,
  { children, render }: Slot,
): ReactElement<AnyProps> | null => {
  const hasNoChildren = isEmpty(children);
  const hasNoRender = isEmpty(render);

  if (hasNoChildren && hasNoRender) {
    return null;
  }

  if (!hasNoChildren && !hasNoRender) {
    throw new TypeError(`${name}: pass either children or render, not both`);
  }

  const element = hasNoRender ? children : render;
  const isElement = isValidElement<AnyProps>(element);

  if (!isElement || element.type === Fragment) {
    throw new TypeError(`${name}: pass exactly one React element`);
  }

  return element;
};
