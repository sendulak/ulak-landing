// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import svelte from '@astrojs/svelte';
import mdx from '@astrojs/mdx';

// https://astro.build/config
export default defineConfig({
  site: 'https://sendulak.com',
  integrations: [sitemap(), svelte(), mdx({ gfm: true })],
  vite: {
    // Bun can install two copies of the same Vite version, whose plugin types differ in name only.
    plugins: [/** @type {any} */ (tailwindcss())],
    resolve: {
      alias: {
        // Lets the components copied from ulak-dashboard keep their original imports.
        '$lib': fileURLToPath(new URL('./src/product', import.meta.url)),
        '$app/environment': fileURLToPath(new URL('./src/product/adapters/environment.ts', import.meta.url)),
      },
    },
  },
});
