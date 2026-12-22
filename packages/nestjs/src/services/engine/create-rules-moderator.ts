import type { Filter, Moderator } from '@drennae-slova/core';

export const createRulesModerator = (filter: Filter): Moderator => {
  const check: Moderator['check'] = async (text, { signal } = {}) => {
    signal?.throwIfAborted();

    const matches = filter.find(text);
    const isProfane = matches.length > 0;

    return {
      isProfane,
      source: isProfane ? 'rules' : null,
      matches,
      category: null,
      status: 'done',
    };
  };

  return {
    check,
    checkMany: (texts, options) =>
      Promise.all(texts.map((text) => check(text, options))),
  };
};
