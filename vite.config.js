import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  server: {
    port: 5173,
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    // three.js va en su propio archivo: cambia poco y el navegador lo deja en caché
    rollupOptions: {
      output: {
        manualChunks: { three: ['three'] },
      },
    },
  },
});
