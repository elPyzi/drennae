import type { Deadline, Limiter } from '../../libs/async/index.js';
import { raceWithAbort } from '../../libs/async/index.js';
import type { Verdict } from '../../models/index.js';

type AskChunksOptions = {
  chunks: string[];
  ask: (chunk: string, signal: AbortSignal) => Promise<Verdict>;
  limit: Limiter;
  deadline: Deadline;
  signal: AbortSignal;
};

const toBanned = async (answer: Promise<Verdict>): Promise<Verdict> => {
  const verdict = await answer;

  if (!verdict.isProfane) {
    throw new Error('Not banned');
  }

  return verdict;
};

const joinAnswers = async (answers: Promise<Verdict>[]): Promise<Verdict> => {
  try {
    return await Promise.any(answers.map(toBanned));
  } catch {
    await Promise.all(answers);

    return { isProfane: false, category: null };
  }
};

export const askChunks = async ({
  chunks,
  ask,
  limit,
  deadline,
  signal,
}: AskChunksOptions): Promise<Verdict> => {
  const finished = new AbortController();
  const anySignal = AbortSignal.any([signal, deadline.signal, finished.signal]);

  const askChunk = (chunk: string): Promise<Verdict> =>
    limit(async () => {
      anySignal.throwIfAborted();
      deadline.start();

      return raceWithAbort(ask(chunk, anySignal), anySignal);
    });

  try {
    return await raceWithAbort(joinAnswers(chunks.map(askChunk)), anySignal);
  } finally {
    deadline.clear();
    finished.abort();
  }
};
