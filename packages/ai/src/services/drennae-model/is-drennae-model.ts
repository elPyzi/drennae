import type { AiConfig, DrennaeModel } from '../../models/index.js';

export const isDrennaeModel = (
  model: AiConfig['model'],
): model is DrennaeModel => typeof model !== 'string' && 'kind' in model;
