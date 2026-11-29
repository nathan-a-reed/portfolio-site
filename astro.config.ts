import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nathanreed.dev',
  output: 'static',
  trailingSlash: 'never',
  build: {
    // Pages are written as `/about.html`, which CloudFront serves for `/about`.
    format: 'file',
    // The Content-Security-Policy allows no inline styles or scripts, so every asset is a file.
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
