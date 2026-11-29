# portfolio-site

Source for `nathanreed.dev`: background, experience, and projects, with links to each project's live demo and repository.

**Status:** the Astro project and design system are in place. Components, pages, and hosting are added in upcoming changes.

## Standards

Work in this repository follows [CONTRIBUTING.md](CONTRIBUTING.md) and the shared standards in [`docs/standards/`](docs/standards), synced from [engineering-standards](https://github.com/nathan-a-reed/engineering-standards). Shared AWS accounts, deployment roles, and DNS come from [aws-foundation](https://github.com/nathan-a-reed/aws-foundation).

## Architecture

A static site built with [Astro](https://astro.build) and TypeScript. Pages ship no client-side JavaScript except where an interactive feature needs it.

```
src/pages/          Routes
src/content/        Projects (Markdown) and experience (YAML), validated by schemas
src/config/         Site profile and navigation shared by every page
src/layouts/        Page shells: head metadata, header, footer
src/components/     Site header, footer, and SEO head
src/design-system/  Tokens, themes, fonts, and components (see its README)
public/             Files served as-is
tests/e2e/          Playwright browser tests
docs/adr/           Architecture decision records
docs/standards/     Synced from engineering-standards
```

## Key decisions

- **Decisions are recorded as ADRs** in [`docs/adr/`](docs/adr), starting with [0001](docs/adr/0001-record-architecture-decisions.md).
- **Every component is checked in all six themes** ([ADR 0003](docs/adr/0003-browser-accessibility-and-visual-tests.md)): the `/styleguide` page, built outside prod, is scanned with axe and compared with reference screenshots.
- **Search metadata comes from one component and the sitemap from `@astrojs/sitemap`** ([ADR 0004](docs/adr/0004-sitemap-and-search-metadata.md)). `robots.txt` disallows crawling everywhere except prod.
- **Color mode and palette are independent settings** ([ADR 0002](docs/adr/0002-theming-model.md)). Palettes are written once with `light-dark()`, and a saved choice is applied before first paint by a blocking external script, so the CSP needs no inline scripts.

## Adding content

- **Project:** add `src/content/projects/<slug>.md` with the frontmatter defined in `src/content/schemas.ts`; the body is the case study. Use `kind: personal` with a `repo` link, or `kind: work` for employer projects, which cannot carry links.
- **Role:** add `src/content/experience/<slug>.yaml`.

An entry that does not match its schema fails the build with the file and field named.

## Local development

Prerequisites: Node.js 24 (see `.nvmrc`) and npm.

```bash
npm ci
npm run dev
```

The dev server runs at `http://localhost:4321`.

| Command | Does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve the built site locally |
| `npm run check` | Type-check Astro and TypeScript files |
| `npm run lint` | Lint with ESLint, including accessibility rules |
| `npm test` | Run unit tests with Vitest |
| `npm run test:e2e` | Run Playwright browser tests against the built site |
| `npm run format` | Format with Prettier (`format:check` verifies only) |

## Testing

Pull requests run the `CI` workflow: format check, lint, type check, unit tests, build, and Playwright browser tests.

Unit tests check WCAG AA contrast for every palette and mode, and that raw colors, font sizes, and spacing stay in token files. Browser tests scan every page and the styleguide for accessibility violations, compare styleguide screenshots in all six themes, and exercise the theme control.

The design system can be browsed at `http://localhost:4321/styleguide` while the dev server runs. After an intended visual change, regenerate the reference screenshots with `npx playwright test --update-snapshots` (after `npm run build`) and review the image diff.

## License

The code is licensed under [MIT](LICENSE). Written content, images, and the résumé are © Nathan Reed, all rights reserved.
