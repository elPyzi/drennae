import type { LanguageModel, LanguageModelUsage } from 'ai';
import { generateText, NoObjectGeneratedError, Output } from 'ai';
import type { ZodType } from 'zod';

import type { Verdict } from '../../models/index.js';
import { buildPrompt } from '../prompt/index.js';

export type ModelRequest = {
  model: LanguageModel;
  instructions: string;
  schema: ZodType<Verdict>;
};

type AskModelOptions = ModelRequest & {
  text: string;
  signal: AbortSignal;
  onUsage: (usage: LanguageModelUsage | undefined) => void;
};

const getErrorUsage = (error: unknown): LanguageModelUsage | undefined =>
  NoObjectGeneratedError.isInstance(error) ? error.usage : undefined;

export const askModel = async ({
  model,
  instructions,
  schema,
  text,
  signal,
  onUsage,
}: AskModelOptions): Promise<Verdict> => {
  try {
    const result = await generateText({
      model,
      instructions,
      prompt: buildPrompt(text),
      output: Output.object({ schema }),
      maxRetries: 0,
      abortSignal: signal,
    });

    onUsage(result.usage);

    return result.output;
  } catch (error) {
    onUsage(getErrorUsage(error));

    throw error;
  }
};
