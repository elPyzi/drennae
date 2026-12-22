'use client';

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { Match, ModerationResult } from '@drennae-slova/core';
import { defaultFilter } from '@drennae-slova/core';

import { DEFAULT_CHECK_ON, DEFAULT_PAUSE_MS } from '../constants/index.js';
import {
  censorText,
  isAiNeeded,
  moderateByAi,
  moderateByRules,
} from '../libs/index.js';
import type {
  ProfanityStatus,
  UseProfanityOptions,
  UseProfanityResult,
} from '../models/index.js';

import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect.js';

type Answer = {
  text: string;
  result: ModerationResult | null;
};

type Run = {
  controller: AbortController;
  promise: Promise<ModerationResult>;
};

const NO_MATCHES: Match[] = [];

const ignoreAbort = (): void => undefined;

const toStatus = (isFinal: boolean, answer: Answer | null): ProfanityStatus => {
  if (isFinal) {
    return 'done';
  }

  if (answer === null) {
    return 'idle';
  }

  return answer.result?.status ?? 'checking';
};

export const useProfanity = (
  text: string,
  options: UseProfanityOptions = {},
): UseProfanityResult => {
  const { mode = 'native', ai, filter = defaultFilter, describedBy } = options;
  const checkOn = ai?.checkOn ?? DEFAULT_CHECK_ON;
  const pauseMs = ai?.pauseMs ?? DEFAULT_PAUSE_MS;
  const api = ai?.api;
  const isNative = ai === undefined;
  const isPauseOn = !isNative && checkOn === 'pause';

  const errorId = useId();
  const deferredText = useDeferredValue(text);
  const latest = useRef({ text, options });
  const run = useRef<Run | null>(null);
  const initialText = useRef(text);
  const isEdited = useRef(false);
  const [lastAnswer, setLastAnswer] = useState<Answer | null>(null);

  const rulesMatches = useMemo(
    () => (mode === 'ai' ? NO_MATCHES : filter.find(deferredText)),
    [mode, filter, deferredText],
  );

  useIsomorphicLayoutEffect(() => {
    latest.current = { text, options };
  });

  useIsomorphicLayoutEffect(() => {
    setLastAnswer(null);

    return () => {
      run.current?.controller.abort();
      run.current = null;
    };
  }, [text, mode, api]);

  const check = useCallback(async (): Promise<ModerationResult> => {
    const { text: checkedText, options: config } = latest.current;
    const rulesResult = moderateByRules(checkedText, config);
    const hasAiStep = isAiNeeded(config, checkedText, rulesResult);

    if (!hasAiStep) {
      setLastAnswer({ text: checkedText, result: rulesResult });

      return rulesResult;
    }

    if (run.current !== null) {
      return run.current.promise;
    }

    const controller = new AbortController();

    const askAi = async (): Promise<ModerationResult> => {
      const result = await moderateByAi(checkedText, config, controller.signal);

      controller.signal.throwIfAborted();

      if (result.status === 'error') {
        run.current = null;
      }

      setLastAnswer({ text: checkedText, result });

      return result;
    };

    setLastAnswer({ text: checkedText, result: null });

    const promise = askAi();

    run.current = { controller, promise };

    return promise;
  }, []);

  useEffect(() => {
    if (text !== initialText.current) {
      isEdited.current = true;
    }

    if (!isPauseOn || !isEdited.current) {
      return undefined;
    }

    const timer = setTimeout(() => {
      check().catch(ignoreAbort);
    }, pauseMs);

    return () => clearTimeout(timer);
  }, [text, mode, api, isPauseOn, pauseMs, check]);

  const handleBlur = useCallback((): void => {
    const { ai: currentAi } = latest.current.options;
    const isBlurOn =
      currentAi !== undefined &&
      (currentAi.checkOn ?? DEFAULT_CHECK_ON) === 'blur';

    if (isBlurOn) {
      check().catch(ignoreAbort);
    }
  }, [check]);

  const isFoundByRules = rulesMatches.length > 0;
  const answer =
    !isNative && lastAnswer?.text === text && !isFoundByRules
      ? lastAnswer
      : null;
  const result = answer?.result ?? null;
  const isProfane = isFoundByRules || result?.isProfane === true;
  const matches = isFoundByRules
    ? rulesMatches
    : (result?.matches ?? NO_MATCHES);
  const censored = useMemo(
    () => censorText(deferredText, matches),
    [deferredText, matches],
  );
  const describedByIds = [describedBy, isProfane ? errorId : undefined];

  return {
    isProfane,
    source: isFoundByRules ? 'rules' : (result?.source ?? null),
    matches,
    censored,
    category: result?.category ?? null,
    status: toStatus(isNative || isFoundByRules, answer),
    check,
    fieldProps: {
      'aria-invalid': isProfane || undefined,
      'aria-describedby': describedByIds.filter(Boolean).join(' ') || undefined,
      onBlur: handleBlur,
    },
    errorProps: { id: errorId, role: 'alert' },
  };
};
