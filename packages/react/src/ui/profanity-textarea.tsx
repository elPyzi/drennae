'use client';

import { forwardRef } from 'react';

import { useProfanityField } from '../hooks/index.js';
import type { ProfanityTextareaProps } from '../models/index.js';

export const ProfanityTextarea = forwardRef<
  HTMLTextAreaElement,
  ProfanityTextareaProps
>((props, ref) =>
  useProfanityField('ProfanityTextarea', <textarea />, props, ref),
);

ProfanityTextarea.displayName = 'ProfanityTextarea';
