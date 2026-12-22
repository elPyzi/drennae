import './register-dom.js';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import type { BoundFunctions, queries } from '@testing-library/react';
import { cleanup, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { userEvent } from '@testing-library/user-event';
import { afterAll, afterEach, beforeAll } from 'bun:test';

import { registerDom } from './register-dom.js';

export const setupDom = (): void => {
  beforeAll(registerDom);
  afterEach(cleanup);
  afterAll(() => GlobalRegistrator.unregister());
};

export const createUser = (): UserEvent => userEvent.setup({ document });

export const getPage = (): BoundFunctions<typeof queries> =>
  within(document.body);

export const eraseField = async (
  user: UserEvent,
  input: HTMLInputElement | HTMLTextAreaElement,
): Promise<void> => {
  await user.type(input, `{Backspace>${input.value.length}/}`);
};
