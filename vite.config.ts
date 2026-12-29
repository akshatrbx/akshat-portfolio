import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative base works on both GitHub Pages project URLs (/repo-name/)
  // and custom domains / user pages (/)
  base: './',
  plugins: [tailwindcss()],
  esbuild: {
    jsx: 'automatic',
  },
});
