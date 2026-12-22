import { defineConfig } from 'oxlint';

export default defineConfig({
  plugins: ['typescript', 'unicorn', 'oxc', 'import', 'promise'],
  ignorePatterns: ['**/dist/**'],

  categories: {
    correctness: 'error',
  },

  rules: {
    'typescript/no-explicit-any': 'error',
    'typescript/no-floating-promises': 'error',
    'typescript/no-misused-promises': 'error',
    'typescript/await-thenable': 'error',
    'typescript/no-unused-vars': 'error',
    'typescript/consistent-type-imports': 'error',
    'typescript/no-non-null-assertion': 'warn',
    'typescript/switch-exhaustiveness-check': 'error',

    'import/no-cycle': 'error',
    'oxc/no-barrel-file': 'error',

    'unicorn/filename-case': [
      'error',
      { cases: { kebabCase: true }, ignore: ['^README\\.md$'] },
    ],

    'eslint/no-console': 'warn',
    'eslint/eqeqeq': 'error',
    'eslint/prefer-const': 'error',
    'eslint/no-nested-ternary': 'error',
  },
});
