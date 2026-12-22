export const squeezeRepeats = (text: string): string => {
  let result = '';
  let previous = '';

  for (const char of text) {
    if (char !== previous) {
      result += char;
    }

    previous = char;
  }

  return result;
};
