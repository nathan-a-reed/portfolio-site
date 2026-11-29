import eslint from '@eslint/js';
import astro from 'eslint-plugin-astro';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  // infra/ is a separate project with its own lint configuration.
  { ignores: ['dist/', '.astro/', 'coverage/', 'test-results/', 'playwright-report/', 'infra/'] },
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.astro'],
      },
    },
  },
  astro.configs['flat/recommended'],
  astro.configs['flat/jsx-a11y-recommended'],
  {
    // astro-eslint-parser does not support the project service and falls back to `project`.
    files: ['**/*.astro'],
    languageOptions: { parserOptions: { projectService: false, project: true } },
    // Template expressions that return markup are typed as errors by the Astro parser.
    rules: {
      '@typescript-eslint/no-unsafe-return': 'off',
      // role="list" on styled lists keeps list semantics in Safari once list-style is removed.
      'astro/jsx-a11y/no-redundant-roles': ['error', { ul: ['list'], ol: ['list'] }],
    },
  },
  {
    files: ['**/*.js'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  {
    files: ['src/**/*.js'],
    languageOptions: { globals: { document: 'readonly', window: 'readonly' } },
  },
);
