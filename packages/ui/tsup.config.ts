import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/server/index.ts', 'src/server/server.ts'],
  outDir: 'dist/server',
  format: ['esm'],
  target: 'node18',
  clean: true,
  sourcemap: true,
  dts: true,
  external: [
    'express',
    'ws',
    'chokidar',
    'commander',
    'yaml',
    'glob',
    'open',
    'vite'
  ],
})
