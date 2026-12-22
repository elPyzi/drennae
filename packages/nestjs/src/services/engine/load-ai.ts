import type * as Ai from '@drennae-slova/ai';

export const loadAi = async (): Promise<typeof Ai> => {
  try {
    return await import('@drennae-slova/ai');
  } catch (error) {
    throw new Error(
      'ProfanityModule could not load AI checks: install @drennae-slova/ai, ai and zod',
      { cause: error },
    );
  }
};
