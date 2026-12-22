import type { ZodType } from 'zod';
import { z } from 'zod';

import type { Verdict } from '../../models/index.js';

export const createAnswerSchema = (
  categories: readonly string[],
): ZodType<Verdict> =>
  z.object({
    isProfane: z.boolean(),
    category: z.enum([...categories]).nullable(),
  });
