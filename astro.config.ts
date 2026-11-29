import sitemap from '@astrojs/sitemap';
import { defineConfig, envField } from 'astro/config';

export default defineConfig({
  site: 'https://nathanreed.dev',
  output: 'static',
  trailingSlash: 'never',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/styleguide'),
    }),
  ],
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
  env: {
    schema: {
      // Which deployment the build is for. Development-only pages are left out of `prod`.
      SITE_ENV: envField.enum({
        context: 'server',
        access: 'public',
        values: ['development', 'test', 'prod'],
        default: 'development',
      }),
    },
  },
});
