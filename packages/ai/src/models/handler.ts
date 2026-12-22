import type { Moderator } from '@drennae-slova/core';

export type ModerationHandlerConfig = {
  moderator: Pick<Moderator, 'check'>;
  authorize: (request: Request) => boolean | Promise<boolean>;
  maxLength?: number;
};

export type ModerationHandler = (request: Request) => Promise<Response>;
