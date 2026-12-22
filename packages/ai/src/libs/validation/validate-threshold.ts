export const validateThreshold = (threshold: number): void => {
  const isValid = threshold > 0 && threshold < 1;

  if (!isValid) {
    throw new TypeError('threshold must be between 0 and 1');
  }
};
