export const readBody = async (
  request: Request,
  maxBytes: number,
): Promise<string | undefined> => {
  const declaredBytes = Number(request.headers.get('content-length'));

  if (declaredBytes > maxBytes) {
    return undefined;
  }

  if (request.body === null) {
    return '';
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let readBytes = 0;
  let body = '';
  let chunk = await reader.read();

  while (!chunk.done) {
    readBytes += chunk.value.byteLength;

    if (readBytes > maxBytes) {
      await reader.cancel();
      return undefined;
    }

    body += decoder.decode(chunk.value, { stream: true });
    chunk = await reader.read();
  }

  return body + decoder.decode();
};
