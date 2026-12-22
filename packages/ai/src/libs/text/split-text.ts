const LAST_SPACE = /\s\S*$/;
const SPLIT_PAIR = /[\uD800-\uDBFF]$/;

const findChunkEnd = (
  text: string,
  start: number,
  maxLength: number,
): number => {
  const hardEnd = start + maxLength;

  if (hardEnd >= text.length) {
    return text.length;
  }

  const spaceIndex = text.slice(start, hardEnd + 1).search(LAST_SPACE);

  if (spaceIndex > 0) {
    return start + spaceIndex;
  }

  const isPairSplit = SPLIT_PAIR.test(text.slice(start, hardEnd));

  return isPairSplit && maxLength > 1 ? hardEnd - 1 : hardEnd;
};

export const splitText = (text: string, maxLength: number): string[] => {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = findChunkEnd(text, start, maxLength);

    chunks.push(text.slice(start, end));
    start = end;
  }

  return chunks;
};
