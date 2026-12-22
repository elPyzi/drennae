import { createIsNotProfane } from '@drennae-slova/class-validator';

import { getCurrentCheck } from '../services/engine/index.js';

export const IsNotProfane = createIsNotProfane(getCurrentCheck);
