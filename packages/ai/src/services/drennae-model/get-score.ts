import type { DrennaeWeights } from '../../models/index.js';

export const getScore = (
  vector: Float32Array,
  { weights, bias }: Pick<DrennaeWeights, 'weights' | 'bias'>,
): number => {
  if (vector.length !== weights.length) {
    throw new RangeError('weights do not match the model');
  }

  const sum = weights.reduce(
    (total, weight, index) => total + weight * (vector[index] ?? 0),
    bias,
  );

  return 1 / (1 + Math.exp(-sum));
};
