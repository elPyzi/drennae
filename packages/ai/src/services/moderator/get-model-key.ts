import type { AiConfig } from '../../models/index.js';
import { isDrennaeModel } from '../drennae-model/index.js';

export const getModelKey = (model: AiConfig['model']): string[] => {
  if (typeof model === 'string') {
    return [model];
  }

  if (isDrennaeModel(model)) {
    return [model.kind, model.id];
  }

  return [model.provider, model.modelId];
};
