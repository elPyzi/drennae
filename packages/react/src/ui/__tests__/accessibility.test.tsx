import '../../__tests__/register-dom.js';
import { MantineProvider, TextInput } from '@mantine/core';
import { render } from '@testing-library/react';
import axe from 'axe-core';
import { expect, test } from 'bun:test';
import type { ReactElement } from 'react';

import { setupDom } from '../../__tests__/setup.js';
import {
  ProfanityInput,
  ProfanityText,
  ProfanityTextarea,
  useProfanity,
} from '../../index.js';

setupDom();

const HookForm = () => {
  const { isProfane, fieldProps, errorProps } = useProfanity('Ты сyка');

  return (
    <label>
      Отзыв
      <textarea
        defaultValue="Ты сyка"
        {...fieldProps}
      />
      {isProfane && <span {...errorProps}>Уберите нецензурные слова</span>}
    </label>
  );
};

const examples: [string, ReactElement][] = [
  [
    'обычная форма',
    <form key="form">
      <label>
        Ник
        <ProfanityInput
          defaultValue="сyка"
          message="Уберите нецензурные слова"
        />
      </label>
      <label>
        Отзыв
        <ProfanityTextarea />
      </label>
    </form>,
  ],
  [
    'Mantine',
    <MantineProvider key="mantine">
      <ProfanityInput defaultValue="сyка">
        <TextInput label="Ник" />
      </ProfanityInput>
    </MantineProvider>,
  ],
  ['хук', <HookForm key="hook" />],
  [
    'текст',
    <p key="text">
      <ProfanityText text="Ты сyка" />
      <ProfanityText
        text="Ты сyка"
        mode="highlight"
      />
    </p>,
  ],
];

test.each(examples)('axe не находит ошибок: %s', async (_, element) => {
  const { container } = render(element);
  const { violations, passes } = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });

  expect(violations.map(({ id }) => id)).toEqual([]);
  expect(passes.length).toBeGreaterThan(0);
});
