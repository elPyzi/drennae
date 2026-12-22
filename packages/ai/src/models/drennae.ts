import type { DRENNAE_KIND } from '../constants/index.js';

import type { Verdict } from './verdict.js';

export type DrennaeWeights = {
  model: string;
  revision?: string;
  threshold: number;
  bias: number;
  weights: readonly number[];
};

export type DrennaeModelConfig = {
  weights: DrennaeWeights;
  threshold?: number;
  cacheDir?: string;
};

export type DrennaeModel = {
  kind: typeof DRENNAE_KIND;
  id: string;
  load: () => Promise<void>;
  check: (text: string) => Promise<Verdict>;
};
