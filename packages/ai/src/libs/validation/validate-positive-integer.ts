export const validatePositiveInteger = (
  name: string,
  value: number,
  max: number = Number.MAX_SAFE_INTEGER,
): void => {
  const isValid = Number.isInteger(value) && value > 0 && value <= max;

  if (!isValid) {
    throw new TypeError(`${name} must be an integer from 1 to ${max}`);
  }
};
