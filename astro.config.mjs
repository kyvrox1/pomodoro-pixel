import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'https://pomodoro-pixel.online',
  base: '/',
  output: 'static',
  adapter: undefined,
  integrations: [tailwind()],
  vite: {
    optimizeDeps: {
      include: ['idb-keyval']
    }
  }
});