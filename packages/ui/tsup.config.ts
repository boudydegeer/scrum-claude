import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/server/index.ts'],
  outDir: 'dist/server',
  format: ['esm'],
  target: 'node18',
  clean: true,
  sourcemap: true,
  dts: false,
  external: [
    'express',
    'ws',
    'chokidar',
    'commander',
    'yaml',
    'glob',
    'vite'
  ],
})
