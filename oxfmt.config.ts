import { defineConfig } from 'oxfmt';

export default defineConfig({
  printWidth: 80,
  singleQuote: true,
  semi: true,
  trailingComma: 'all',
  arrowParens: 'always',
  singleAttributePerLine: true,

  sortImports: {
    groups: [
      ['type-builtin', 'value-builtin', 'type-external', 'value-external'],
      ['type-internal', 'value-internal'],
      ['type-parent', 'value-parent'],
      ['type-sibling', 'value-sibling', 'type-index', 'value-index'],
      'unknown',
    ],
    newlinesBetween: true,
    internalPattern: ['@drennae-slova/'],
  },

  sortPackageJson: false,
  ignorePatterns: ['**/dist/**', 'bun.lock'],
});
