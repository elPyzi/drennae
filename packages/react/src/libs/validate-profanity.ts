import type {
  ValidateAiOptions,
  ValidatedText,
  ValidateNativeOptions,
} from '../models/index.js';

import {
  isAiNeeded,
  moderateByAi,
  moderateByRules,
} from './moderation/index.js';

export function validateProfanity(
  options: ValidateNativeOptions,
): (text: ValidatedText) => true | string;
export function validateProfanity(
  options: ValidateAiOptions,
): (text: ValidatedText) => Promise<true | string>;
export function validateProfanity(
  options: ValidateNativeOptions | ValidateAiOptions,
) {
  const { message } = options;

  if (options.ai === undefined) {
    return (text: ValidatedText) => {
      const { isProfane } = moderateByRules(text ?? '', options);

      return isProfane ? message : true;
    };
  }

  return async (text: ValidatedText) => {
    const value = text ?? '';
    const rulesResult = moderateByRules(value, options);
    const hasAiStep = isAiNeeded(options, value, rulesResult);
    const { isProfane } = hasAiStep
      ? await moderateByAi(value, options, new AbortController().signal)
      : rulesResult;

    return isProfane ? message : true;
  };
}
