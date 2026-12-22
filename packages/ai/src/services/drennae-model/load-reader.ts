import { READER_DTYPE, READER_PREFIX } from '../../constants/index.js';

import { loadTransformers } from './load-transformers.js';

export type Reader = (text: string) => Promise<Float32Array>;

type ReaderConfig = {
  model: string;
  revision?: string;
  cacheDir?: string;
};

export const loadReader = async ({
  model,
  revision = 'main',
  cacheDir,
}: ReaderConfig): Promise<Reader> => {
  const { pipeline } = await loadTransformers();
  const extract = await pipeline('feature-extraction', model, {
    dtype: READER_DTYPE,
    revision,
    cache_dir: cacheDir,
  });

  return async (text) => {
    const { data } = await extract(`${READER_PREFIX}${text}`, {
      pooling: 'mean',
      normalize: true,
    });

    return Float32Array.from(data, Number);
  };
};
