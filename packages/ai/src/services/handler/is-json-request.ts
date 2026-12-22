export const isJsonRequest = (request: Request): boolean => {
  const [mediaType = ''] = (request.headers.get('content-type') ?? '').split(
    ';',
  );

  return mediaType.trim().toLowerCase() === 'application/json';
};
