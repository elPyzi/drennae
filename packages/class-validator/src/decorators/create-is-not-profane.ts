import type { ValidatorConstraintInterface } from 'class-validator';
import { registerDecorator } from 'class-validator';

import { defaultFilter } from '@drennae-slova/core';

import { DEFAULT_MESSAGE, VALIDATOR_NAME } from '../constants/index.js';
import type { IsNotProfaneDecorator, ProfanityCheck } from '../models/index.js';

const checkText = (
  text: string,
  { filter = defaultFilter, moderator }: ProfanityCheck,
): boolean | Promise<boolean> => {
  if (moderator === undefined) {
    return !filter.check(text);
  }

  return moderator.check(text).then(({ isProfane }) => !isProfane);
};

const createValidator = (
  getCheck: () => ProfanityCheck,
): ValidatorConstraintInterface => ({
  validate: (value: unknown) =>
    typeof value === 'string' && checkText(value, getCheck()),
  defaultMessage: () => DEFAULT_MESSAGE,
});

export const createIsNotProfane =
  (getDefaultCheck: () => ProfanityCheck): IsNotProfaneDecorator =>
  ({ filter, moderator, ...options } = {}) => {
    const ownCheck = moderator ? { moderator } : { filter };
    const hasOwnCheck = filter !== undefined || moderator !== undefined;
    const validator = createValidator(
      hasOwnCheck ? () => ownCheck : getDefaultCheck,
    );

    return (target, propertyName) => {
      if (typeof propertyName === 'symbol') {
        throw new TypeError('IsNotProfane does not support symbol properties');
      }

      registerDecorator({
        name: VALIDATOR_NAME,
        async: moderator !== undefined,
        target: target.constructor,
        propertyName,
        options,
        validator,
      });
    };
  };
