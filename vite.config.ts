/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/** GitHub Pages: "/" for a user site or custom domain, "/<repository>/" for a project site. */
const base = (process.env.BASE_PATH ?? '/').replace(/^\/?/, '/').replace(/\/?$/, '/');

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': r('./src') } },
  build: {
    target: 'es2022',
    // Two pages: the portfolio, and the separate biodata page (biodata/).
    rolldownOptions: { input: { main: r('./index.html'), biodata: r('./biodata/index.html') } },
  },
  server: {
    fs: {
      // Vite's own list, plus the biodata's plain sources: never served, even with --host on the local network.
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem,key,p12,pfx,cer,der}',
        '.npmrc',
        '.yarnrc.yml',
        '**/.git/**',
        '**/.local/**',
      ],
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
