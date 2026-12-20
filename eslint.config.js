import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      '**/node_modules/**',
      '.data/**',
      '.toolchains/**',
      'vendor/**',
      '**/dist/**',
      '**/generated/**',
      'problems/catalog/**',
      'problems/rankings/**',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: globals.node },
    rules: {
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
      'no-constant-condition': ['error', { checkLoops: false }],
    },
  },
  {
    files: [
      'frontend/**/*.js',
      'judge/**/*.js',
      'shared/**/*.js',
      'problems/**/*.js',
      'tests/browser/**/*.mjs',
    ],
    languageOptions: { globals: { ...globals.browser, ...globals.worker } },
  },
];
