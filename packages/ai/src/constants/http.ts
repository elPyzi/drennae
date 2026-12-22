export const HTTP_ERRORS = {
  invalidBody: { status: 400, message: 'Invalid body' },
  unauthorized: { status: 401, message: 'Unauthorized' },
  methodNotAllowed: { status: 405, message: 'Method not allowed' },
  tooLong: { status: 413, message: 'Text is too long' },
  notJson: { status: 415, message: 'Content-Type must be application/json' },
  internal: { status: 500, message: 'Internal error' },
};
export const ALLOWED_METHOD = 'POST';
export const RESPONSE_HEADERS = { 'Cache-Control': 'no-store' };
