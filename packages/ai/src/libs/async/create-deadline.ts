export type Deadline = {
  signal: AbortSignal;
  start: () => void;
  getRemainingMs: () => number;
  clear: () => void;
};

export const createDeadline = (timeoutMs: number): Deadline => {
  const controller = new AbortController();
  let startedAt: number | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const start = (): void => {
    if (startedAt !== undefined) {
      return;
    }

    startedAt = performance.now();
    timer = setTimeout(() => {
      controller.abort(new DOMException('Time is over', 'TimeoutError'));
    }, timeoutMs);
  };

  const getRemainingMs = (): number => {
    const now = performance.now();

    return Math.max(0, timeoutMs - (now - (startedAt ?? now)));
  };

  const clear = (): void => clearTimeout(timer);

  return { signal: controller.signal, start, getRemainingMs, clear };
};
