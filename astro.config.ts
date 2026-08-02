import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { site } from './site.config';

export default defineConfig({
  site: site.url,
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
