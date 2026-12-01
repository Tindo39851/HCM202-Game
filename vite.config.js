import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  base: '/',
  server: {
    port: 5173,
    strictPort: false
  },
  preview: {
    port: 4173,
    strictPort: false
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: mode === 'development'
  }
}));
