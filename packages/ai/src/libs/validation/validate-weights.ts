import type { DrennaeWeights } from '../../models/index.js';

export const validateWeights = ({ weights, bias }: DrennaeWeights): void => {
  const isValid =
    weights.length > 0 && [bias, ...weights].every(Number.isFinite);

  if (!isValid) {
    throw new TypeError('weights and bias must be finite numbers');
  }
};
