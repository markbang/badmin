import { tanstackConfig } from '@tanstack/eslint-config'

export default [
  {
    ignores: [
      '.next/**',
      'app/**',
      'dist/**',
      'eslint.config.js',
      'src/routeTree.gen.ts',
      'uno.config.ts',
      'vitest.config.ts',
    ],
  },
  ...tanstackConfig,
  {
    rules: {
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/consistent-type-imports': 'off',
      'import/consistent-type-specifier-style': 'off',
      'import/order': 'off',
      'sort-imports': 'off',
    },
  },
]
