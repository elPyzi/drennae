import type { FieldElement } from '../../models/index.js';

const ATTRIBUTE = 'aria-invalid';

export const holdInvalid = (field: FieldElement): (() => void) => {
  let previous: string | null = null;

  const observer = new MutationObserver(() => hold());

  const hold = (): void => {
    previous = field.getAttribute(ATTRIBUTE);

    if (previous !== 'true') {
      field.setAttribute(ATTRIBUTE, 'true');
      observer.takeRecords();
    }
  };

  observer.observe(field, { attributes: true, attributeFilter: [ATTRIBUTE] });
  hold();

  return () => {
    const isChangedOutside = observer.takeRecords().length > 0;

    observer.disconnect();

    if (isChangedOutside || previous === 'true') {
      return;
    }

    if (previous === null) {
      field.removeAttribute(ATTRIBUTE);
      return;
    }

    field.setAttribute(ATTRIBUTE, previous);
  };
};
