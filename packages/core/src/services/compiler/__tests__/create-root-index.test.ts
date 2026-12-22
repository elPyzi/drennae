import { expect, test } from 'bun:test';

import { createRootIndex } from '../create-root-index.js';

const index = createRootIndex(
  [
    ['сук', 'сук'],
    ['жоп', 'жоп'],
    ['сс', 'сс'],
  ],
  6,
);

test('находит корни в любом месте слова', () => {
  expect(index.find('сука')).toContain('сук');
  expect(index.find('пожопа')).toEqual(['жоп']);
});

test('не замечает повторы букв', () => {
  expect(index.find('суууука')).toContain('сук');
  expect(index.find('сссать')).toEqual(['сс']);
});

test('ничего не находит в чистом слове', () => {
  expect(index.find('корт')).toEqual([]);
  expect(index.find('')).toEqual([]);
});

test('подставляет букву вместо маски', () => {
  expect(index.findMasked('с*ка')).toContain('сук');
  expect(index.findMasked('пож#па')).toEqual(['жоп']);
  expect(index.findMasked('сссу*а')).toContain('сук');
  expect(index.findMasked('с*ать')).toContain('сс');
  expect(index.findMasked('к*рт')).toEqual([]);
});

test('не считает корнем одни маски', () => {
  expect(index.findMasked('а***б')).toEqual([]);
});
