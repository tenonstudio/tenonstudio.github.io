import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tenonstudio.org',
  outDir: 'dist',
  publicDir: 'public',
  build: {
    format: 'directory'
  },
  trailingSlash: 'always'
});
