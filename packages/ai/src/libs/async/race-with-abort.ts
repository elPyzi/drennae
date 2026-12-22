export const raceWithAbort = <T>(
  promise: Promise<T>,
  signal?: AbortSignal,
): Promise<T> => {
  if (signal === undefined) {
    return promise;
  }

  return new Promise<T>((resolve, reject) => {
    const handleAbort = () => reject(signal.reason);

    promise
      .finally(() => signal.removeEventListener('abort', handleAbort))
      .then(resolve, reject);

    if (signal.aborted) {
      handleAbort();
      return;
    }

    signal.addEventListener('abort', handleAbort, { once: true });
  });
};
