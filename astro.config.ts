import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nathanreed.dev',
  output: 'static',
  trailingSlash: 'never',
  build: {
    // Pages are written as `/about.html`, which CloudFront serves for `/about`.
    format: 'file',
  },
});
