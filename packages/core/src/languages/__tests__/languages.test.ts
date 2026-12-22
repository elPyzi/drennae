import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

import { isProfane } from '../../index.js';

const readLines = (name: string): string[] =>
  readFileSync(new URL(`./fixtures/${name}.txt`, import.meta.url), 'utf8')
    .split('\n')
    .filter((line) => line !== '');

describe.each(['ru', 'be', 'en'])('%s', (code) => {
  test.each(readLines(`profane.${code}`))('отклоняет «%s»', (text) => {
    expect(isProfane(text)).toBe(true);
  });

  test.each(readLines(`clean.${code}`))('пропускает «%s»', (text) => {
    expect(isProfane(text)).toBe(false);
  });
});
