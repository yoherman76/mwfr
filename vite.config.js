import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const pages = ['index.html', 'arsenal/index.html', 'clases/index.html', 'ventajas/index.html', 'mapas/index.html'];

export default defineConfig({
  appType: 'mpa',
  build: {
    rolldownOptions: {
      input: pages.map((page) => fileURLToPath(new URL(page, import.meta.url)))
    }
  }
});
