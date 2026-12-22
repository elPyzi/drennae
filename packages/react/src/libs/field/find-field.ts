import type { FieldElement } from '../../models/index.js';

const isElement = (value: unknown): value is Element =>
  typeof value === 'object' &&
  value !== null &&
  'nodeType' in value &&
  value.nodeType === 1;

const isField = (element: Element): element is FieldElement =>
  element.tagName === 'INPUT' || element.tagName === 'TEXTAREA';

const toElement = (node: unknown): Element | null => {
  const isNode = isElement(node);

  if (isNode) {
    return node;
  }

  const inner =
    typeof node === 'object' && node !== null && 'nativeElement' in node
      ? node.nativeElement
      : null;
  const isInnerNode = isElement(inner);

  return isInnerNode ? inner : null;
};

export const findField = (node: unknown): FieldElement | null => {
  const element = toElement(node);

  if (element === null) {
    return null;
  }

  const isOwnField = isField(element);

  return isOwnField
    ? element
    : element.querySelector<FieldElement>('input, textarea');
};
