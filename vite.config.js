import { defineConfig } from 'vite';

export default defineConfig({
  // Rutas relativas: funciona en la raíz de un dominio y en GitHub Pages.
  base: './',
  build: {
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        // three.js va en su propio archivo: cambia poco y el navegador lo deja en caché
        codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]/ }] },
      },
    },
  },
});
