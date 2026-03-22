import { tanstackConfig } from '@tanstack/eslint-config'

export default [
  {
    ignores: [
      '.next/**',
      '.source/**',
      'eslint.config.js',
      'next.config.mjs',
      'next-env.d.ts',
      'postcss.config.mjs',
      'source.config.ts',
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
