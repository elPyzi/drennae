export type AnyProps = Record<string, unknown>;

type Handler = (...args: unknown[]) => unknown;

const HANDLER_NAME = /^on[A-Z]/;

const isHandler = (value: unknown): value is Handler =>
  typeof value === 'function';

const isObject = (value: unknown): value is object =>
  typeof value === 'object' && value !== null;

const mergeValue = (name: string, base: unknown, own: unknown): unknown => {
  const areHandlers =
    HANDLER_NAME.test(name) && isHandler(base) && isHandler(own);

  if (areHandlers) {
    return (...args: unknown[]) => {
      own(...args);
      base(...args);
    };
  }

  const areClassNames =
    name === 'className' && typeof base === 'string' && typeof own === 'string';

  if (areClassNames) {
    return `${base} ${own}`.trim();
  }

  const areStyles = name === 'style' && isObject(base) && isObject(own);

  if (areStyles) {
    return { ...base, ...own };
  }

  return own === undefined ? base : own;
};

export const mergeProps = (base: AnyProps, own: AnyProps): AnyProps => {
  const merged = { ...base };

  for (const [name, value] of Object.entries(own)) {
    merged[name] = mergeValue(name, base[name], value);
  }

  return merged;
};
