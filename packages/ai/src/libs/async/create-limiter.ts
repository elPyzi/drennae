export type Limiter = <T>(task: () => Promise<T>) => Promise<T>;

export const createLimiter = (concurrency: number): Limiter => {
  const queue: (() => void)[] = [];
  let activeCount = 0;

  const acquire = async (): Promise<void> => {
    if (activeCount < concurrency) {
      activeCount += 1;
      return;
    }

    await new Promise<void>((resolve) => {
      queue.push(resolve);
    });
  };

  const release = (): void => {
    const next = queue.shift();

    if (next === undefined) {
      activeCount -= 1;
      return;
    }

    next();
  };

  return async (task) => {
    await acquire();

    try {
      return await task();
    } finally {
      release();
    }
  };
};
