import { raceWithAbort } from './race-with-abort.js';

type Job<T> = {
  promise: Promise<T>;
  controller: AbortController;
  waiters: number;
  isDelivered: boolean;
};

export type SharedValue<T> = {
  value: T;
  isFirst: boolean;
};

export type SharedRunner<T> = (
  key: string,
  task: (signal: AbortSignal) => Promise<T>,
  signal?: AbortSignal,
) => Promise<SharedValue<T>>;

export const createSharedRunner = <T>(): SharedRunner<T> => {
  const jobs = new Map<string, Job<T>>();

  const forgetJob = (key: string, job: Job<T>): void => {
    const isCurrent = jobs.get(key) === job;

    if (isCurrent) {
      jobs.delete(key);
    }
  };

  const startJob = (
    key: string,
    task: (signal: AbortSignal) => Promise<T>,
  ): Job<T> => {
    const controller = new AbortController();
    const job: Job<T> = {
      promise: task(controller.signal).finally(() => forgetJob(key, job)),
      controller,
      waiters: 0,
      isDelivered: false,
    };

    jobs.set(key, job);

    return job;
  };

  return async (key, task, signal) => {
    const job = jobs.get(key) ?? startJob(key, task);

    job.waiters += 1;

    try {
      const value = await raceWithAbort(job.promise, signal);
      const isFirst = !job.isDelivered;

      job.isDelivered = true;

      return { value, isFirst };
    } finally {
      job.waiters -= 1;

      if (job.waiters === 0) {
        forgetJob(key, job);
        job.controller.abort();
      }
    }
  };
};
