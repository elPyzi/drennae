import type * as Transformers from '@huggingface/transformers';

export const loadTransformers = async (): Promise<typeof Transformers> => {
  try {
    return await import('@huggingface/transformers');
  } catch (error) {
    throw new Error('drennaeModel needs @huggingface/transformers', {
      cause: error,
    });
  }
};
