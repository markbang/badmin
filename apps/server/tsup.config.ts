import { defineConfig } from 'tsup'

export default defineConfig({
  clean: true,
  dts: false,
  entry: ['src/index.ts'],
  format: ['esm'],
  noExternal: ['@repo/contracts'],
  outDir: 'dist',
})
