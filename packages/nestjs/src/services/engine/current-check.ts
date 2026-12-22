import type { ProfanityCheck } from '@drennae-slova/class-validator';

let currentCheck: ProfanityCheck = {};

export const getCurrentCheck = (): ProfanityCheck => currentCheck;

export const setCurrentCheck = (check: ProfanityCheck): void => {
  currentCheck = check;
};

export const resetCurrentCheck = (check: ProfanityCheck): void => {
  if (currentCheck === check) {
    currentCheck = {};
  }
};
