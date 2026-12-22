import type { Filter, Moderator } from '@drennae-slova/core';
import { defaultFilter } from '@drennae-slova/core';

type RulesOptions = {
  filter?: Filter;
  moderator?: never;
};

type ModeratorOptions = {
  filter?: never;
  moderator: Pick<Moderator, 'check'>;
};

export function notProfane(options?: RulesOptions): (text: string) => boolean;
export function notProfane(
  options: ModeratorOptions,
): (text: string) => Promise<boolean>;
export function notProfane({
  filter = defaultFilter,
  moderator,
}: RulesOptions | ModeratorOptions = {}) {
  if (moderator === undefined) {
    return (text: string) => !filter.check(text);
  }

  return async (text: string) => {
    const { isProfane } = await moderator.check(text);

    return !isProfane;
  };
}
