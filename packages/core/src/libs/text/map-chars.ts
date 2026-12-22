export const mapChars = (
  text: string,
  chars: ReadonlyMap<string, string>,
): string => {
  if (chars.size === 0) {
    return text;
  }

  let result = '';

  for (const char of text) {
    result += chars.get(char) ?? char;
  }

  return result;
};
