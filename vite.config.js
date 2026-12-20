import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  root: 'frontend',
  publicDir: false,
  build: { target: 'es2022', outDir: 'dist', emptyOutDir: true },
  server: {
    fs: {
      allow: [
        'frontend',
        'shared',
        'judge/engine',
        'judge/languages',
        'judge/comparators',
        'judge/runners',
        'problems',
        'node_modules',
      ].map(dir => resolve(dir)),
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/runners/local.js', '**/problems/catalog/**'],
    },
  },
});
