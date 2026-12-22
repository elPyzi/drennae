import {
  ALLOWED_METHOD,
  BODY_OVERHEAD_BYTES,
  DEFAULT_HANDLER_MAX_LENGTH,
  MAX_BYTES_PER_CHAR,
  RESPONSE_HEADERS,
} from '../../constants/index.js';
import { validatePositiveInteger } from '../../libs/validation/index.js';
import type {
  ModerationHandler,
  ModerationHandlerConfig,
} from '../../models/index.js';

import { createErrorResponse } from './create-error-response.js';
import { isJsonRequest } from './is-json-request.js';
import { parseText } from './parse-text.js';
import { readBody } from './read-body.js';

export const createModerationHandler = ({
  moderator,
  authorize,
  maxLength = DEFAULT_HANDLER_MAX_LENGTH,
}: ModerationHandlerConfig): ModerationHandler => {
  validatePositiveInteger('maxLength', maxLength);

  const maxBytes = maxLength * MAX_BYTES_PER_CHAR + BODY_OVERHEAD_BYTES;

  const handle = async (request: Request): Promise<Response> => {
    if (request.method !== ALLOWED_METHOD) {
      return createErrorResponse('methodNotAllowed', { Allow: ALLOWED_METHOD });
    }

    const isAuthorized = (await authorize(request)) === true;

    if (!isAuthorized) {
      return createErrorResponse('unauthorized');
    }

    const isJson = isJsonRequest(request);

    if (!isJson) {
      return createErrorResponse('notJson');
    }

    const body = await readBody(request, maxBytes);

    if (body === undefined) {
      return createErrorResponse('tooLong');
    }

    const text = parseText(body);

    if (text === undefined) {
      return createErrorResponse('invalidBody');
    }

    if (text.length > maxLength) {
      return createErrorResponse('tooLong');
    }

    const result = await moderator.check(text, { signal: request.signal });

    return Response.json(result, { headers: RESPONSE_HEADERS });
  };

  return async (request) => {
    try {
      return await handle(request);
    } catch {
      return createErrorResponse('internal');
    }
  };
};
