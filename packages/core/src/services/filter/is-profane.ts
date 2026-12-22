import { be, en, ru } from '../../languages/index.js';

import { createFilter } from './create-filter.js';

export const defaultFilter = createFilter({ languages: [ru, be, en] });

export const isProfane = (text: string): boolean => defaultFilter.check(text);
