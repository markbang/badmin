import { tanstackConfig } from '@tanstack/eslint-config'

export default [
  {
    ignores: ['dist/**', 'drizzle/**', 'eslint.config.js', 'tsup.config.ts', 'vitest.config.ts'],
  },
  ...tanstackConfig,
  {
    rules: {
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/consistent-type-imports': 'off',
      '@typescript-eslint/method-signature-style': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
      '@typescript-eslint/require-await': 'off',
      'import/consistent-type-specifier-style': 'off',
      'import/no-duplicates': 'off',
      'import/order': 'off',
      'sort-imports': 'off',
    },
  },
]
