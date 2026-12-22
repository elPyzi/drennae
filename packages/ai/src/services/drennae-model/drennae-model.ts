import {
  DRENNAE_KIND,
  READER_MAX_LENGTH,
  THREAT_CATEGORY,
} from '../../constants/index.js';
import { isBlank, splitText } from '../../libs/text/index.js';
import {
  validateThreshold,
  validateWeights,
} from '../../libs/validation/index.js';
import type { DrennaeModel, DrennaeModelConfig } from '../../models/index.js';

import { getScore } from './get-score.js';
import type { Reader } from './load-reader.js';
import { loadReader } from './load-reader.js';

export const drennaeModel = ({
  weights,
  threshold = weights.threshold,
  cacheDir,
}: DrennaeModelConfig): DrennaeModel => {
  validateWeights(weights);
  validateThreshold(threshold);

  const { model, revision, bias } = weights;
  let reader: Promise<Reader> | undefined;

  const getReader = (): Promise<Reader> => {
    reader ??= loadReader({ model, revision, cacheDir }).catch((error) => {
      reader = undefined;

      throw error;
    });

    return reader;
  };

  const load: DrennaeModel['load'] = async () => {
    const read = await getReader();

    getScore(await read('text'), weights);
  };

  const check: DrennaeModel['check'] = async (text) => {
    const read = await getReader();
    const parts = splitText(text, READER_MAX_LENGTH).filter(
      (part) => !isBlank(part),
    );

    for (const part of parts) {
      const score = getScore(await read(part), weights);

      if (score >= threshold) {
        return { isProfane: true, category: THREAT_CATEGORY };
      }
    }

    return { isProfane: false, category: null };
  };

  return {
    kind: DRENNAE_KIND,
    id: JSON.stringify([model, revision, threshold, bias]),
    load,
    check,
  };
};
