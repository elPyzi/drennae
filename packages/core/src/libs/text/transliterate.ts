export const transliterate = (
  word: string,
  table: ReadonlyMap<string, string>,
  maxLength: number,
): string => {
  let result = '';
  let position = 0;

  while (position < word.length) {
    let length = Math.min(maxLength, word.length - position);
    let value = table.get(word.slice(position, position + length));

    while (value === undefined && length > 1) {
      length -= 1;
      value = table.get(word.slice(position, position + length));
    }

    result += value ?? word.slice(position, position + length);
    position += length;
  }

  return result;
};
