import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/** Multi-page static build: one HTML entry per tool so each is indexed on its own URL. */
export default defineConfig({
  build: {
    target: 'es2020',

    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        engagement: resolve(__dirname, 'engagement-rate.html'),
        aiCost: resolve(__dirname, 'ai-api-cost.html'),
        youtube: resolve(__dirname, 'youtube-rpm.html'),
        freelance: resolve(__dirname, 'freelance-rate.html'),
        utm: resolve(__dirname, 'utm-builder.html'),
        about: resolve(__dirname, 'about.html'),
        privacy: resolve(__dirname, 'privacy.html'),
        notFound: resolve(__dirname, '404.html'),
      },
    },
  },
});
