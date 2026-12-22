'use client';

import { forwardRef } from 'react';

import { useProfanityField } from '../hooks/index.js';
import type { ProfanityInputProps } from '../models/index.js';

export const ProfanityInput = forwardRef<HTMLInputElement, ProfanityInputProps>(
  (props, ref) => useProfanityField('ProfanityInput', <input />, props, ref),
);

ProfanityInput.displayName = 'ProfanityInput';
