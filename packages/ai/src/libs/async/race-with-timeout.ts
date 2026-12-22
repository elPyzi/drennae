import { createDeadline } from './create-deadline.js';
import { raceWithAbort } from './race-with-abort.js';

export const raceWithTimeout = async <T>(
  promise: Promise<T>,
  timeoutMs: number,
): Promise<T> => {
  const deadline = createDeadline(timeoutMs);

  deadline.start();

  try {
    return await raceWithAbort(promise, deadline.signal);
  } finally {
    deadline.clear();
  }
};
