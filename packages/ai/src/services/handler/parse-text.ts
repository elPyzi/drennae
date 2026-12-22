import { z } from 'zod';

const bodySchema = z.object({ text: z.string() });

export const parseText = (body: string): string | undefined => {
  try {
    const { data } = bodySchema.safeParse(JSON.parse(body));

    return data?.text;
  } catch {
    return undefined;
  }
};
