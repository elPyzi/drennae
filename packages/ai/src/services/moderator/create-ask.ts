import type { LanguageModelUsage } from 'ai';

import type { AiConfig, Verdict } from '../../models/index.js';
import { isDrennaeModel } from '../drennae-model/index.js';
import { createAnswerSchema } from '../prompt/index.js';

import { askModel } from './ask-model.js';

type AskConfig = {
  model: AiConfig['model'];
  categories: readonly string[];
  instructions: string;
};

type AskOptions = {
  text: string;
  signal: AbortSignal;
  onUsage: (usage: LanguageModelUsage | undefined) => void;
};

export type Ask = (options: AskOptions) => Promise<Verdict>;

export const createAsk = ({
  model,
  categories,
  instructions,
}: AskConfig): Ask => {
  if (isDrennaeModel(model)) {
    return ({ text }) => model.check(text);
  }

  const schema = createAnswerSchema(categories);

  return (options) => askModel({ model, instructions, schema, ...options });
};
