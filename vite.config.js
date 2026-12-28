import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const pages = ['index.html', 'arsenal/index.html', 'clases/index.html', 'ventajas/index.html', 'mapas/index.html'];

// Vite regenerates the entry scripts in production. Keep the initial Vue
// render inside the browser's first-paint barrier for view transitions.
const renderBlockingEntry = {
  name: 'render-blocking-entry',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      return html.replaceAll('<script type="module" crossorigin src=', '<script type="module" blocking="render" crossorigin src=');
    }
  }
};

export default defineConfig({
  base: '/mwfr/',
  plugins: [vue(), tailwindcss(), renderBlockingEntry],
  appType: 'mpa',
  build: {
    rolldownOptions: {
      input: pages.map((page) => fileURLToPath(new URL(page, import.meta.url)))
    }
  }
});
