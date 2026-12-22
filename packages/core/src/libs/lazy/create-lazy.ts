export const createLazy = <T extends object>(create: () => T): (() => T) => {
  let value: T | undefined;

  return () => {
    value ??= create();

    return value;
  };
};
