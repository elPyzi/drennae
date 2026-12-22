import type { AiRequestConfig } from '../../models/index.js';

export const requestModeration = async (
  text: string,
  { api, headers, request }: AiRequestConfig,
  signal: AbortSignal,
): Promise<unknown> => {
  if (request !== undefined) {
    return request(text, { signal });
  }

  const response = await fetch(api, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify({ text }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Moderation request failed with status ${response.status}`);
  }

  return response.json();
};
