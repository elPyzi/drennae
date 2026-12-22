import { HTTP_ERRORS, RESPONSE_HEADERS } from '../../constants/index.js';

export const createErrorResponse = (
  name: keyof typeof HTTP_ERRORS,
  headers: Record<string, string> = {},
): Response => {
  const { status, message } = HTTP_ERRORS[name];

  return Response.json(
    { error: message },
    { status, headers: { ...RESPONSE_HEADERS, ...headers } },
  );
};
