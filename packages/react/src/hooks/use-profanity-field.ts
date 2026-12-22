'use client';

import type { ForwardedRef, ReactElement } from 'react';
import {
  cloneElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { Match } from '@drennae-slova/core';
import { defaultFilter } from '@drennae-slova/core';

import type { AnyProps } from '../libs/index.js';
import {
  findField,
  getElementRef,
  getSlotElement,
  holdInvalid,
  isSameMatches,
  mergeProps,
  mergeRefs,
} from '../libs/index.js';
import type {
  FieldElement,
  FieldOptions,
  FieldSlotProps,
} from '../models/index.js';

import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect.js';

export const useProfanityField = <TElement extends FieldElement>(
  name: string,
  nativeElement: ReactElement<AnyProps>,
  props: FieldOptions & FieldSlotProps,
  forwardedRef: ForwardedRef<TElement>,
): ReactElement => {
  const {
    filter = defaultFilter,
    checkOn = 'input',
    onProfanity,
    message,
    children,
    render,
    ...fieldProps
  } = props;
  const element = getSlotElement(name, { children, render }) ?? nativeElement;
  const elementRef = getElementRef(element);

  const latest = useRef({ filter, onProfanity });
  const field = useRef<FieldElement | null>(null);
  const checkedText = useRef('');
  const checkedFilter = useRef(filter);
  const matches = useRef<Match[]>([]);
  const [isProfane, setIsProfane] = useState(false);

  const setField = useCallback((node: unknown): void => {
    field.current = findField(node);
  }, []);
  const ref = useMemo(
    () => mergeRefs(setField, elementRef, forwardedRef),
    [setField, elementRef, forwardedRef],
  );

  const check = useCallback((): void => {
    if (field.current === null) {
      return;
    }

    const { value } = field.current;
    const { filter: currentFilter, onProfanity: notify } = latest.current;
    const found = currentFilter.find(value);
    const isSame = isSameMatches(matches.current, found);

    checkedText.current = value;
    checkedFilter.current = currentFilter;
    matches.current = found;
    setIsProfane(found.length > 0);

    if (!isSame) {
      notify?.(found);
    }
  }, []);

  useIsomorphicLayoutEffect(() => {
    latest.current = { filter, onProfanity };

    const isTextChanged =
      field.current !== null && field.current.value !== checkedText.current;
    const isFilterChanged =
      checkOn === 'input' && filter !== checkedFilter.current;

    if (isTextChanged || isFilterChanged) {
      check();
    }
  });

  useIsomorphicLayoutEffect(() => {
    if (field.current === null || message === undefined) {
      return undefined;
    }

    const target = field.current;

    target.setCustomValidity(isProfane ? message : '');

    return () => target.setCustomValidity('');
  }, [message, isProfane]);

  useIsomorphicLayoutEffect(
    () =>
      isProfane && field.current !== null
        ? holdInvalid(field.current)
        : undefined,
    [isProfane],
  );

  useEffect(() => {
    const root = field.current?.getRootNode();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const handleReset = (event: Event): void => {
      if (event.target === field.current?.form) {
        clearTimeout(timer);
        timer = setTimeout(check);
      }
    };

    root?.addEventListener('reset', handleReset, true);

    return () => {
      clearTimeout(timer);
      root?.removeEventListener('reset', handleReset, true);
    };
  }, [check]);

  const handleChange = (): void => {
    if (checkOn === 'input' || isProfane) {
      check();
      return;
    }

    checkedText.current = field.current?.value ?? '';
  };

  const ownProps = { onChange: handleChange, onBlur: check };
  const profaneProps = isProfane
    ? { 'aria-invalid': true, 'data-profane': true }
    : {};

  return cloneElement(element, {
    ...mergeProps(mergeProps(ownProps, fieldProps), element.props),
    ...profaneProps,
    ref,
  });
};
