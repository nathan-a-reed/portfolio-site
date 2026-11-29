# portfolio-site

Source for `nathanreed.dev`: background, experience, and projects, with links to each project's live demo and repository.

**Status:** the Astro project and design system are in place. Components, pages, and hosting are added in upcoming changes.

## Standards

Work in this repository follows [CONTRIBUTING.md](CONTRIBUTING.md) and the shared standards in [`docs/standards/`](docs/standards), synced from [engineering-standards](https://github.com/nathan-a-reed/engineering-standards). Shared AWS accounts, deployment roles, and DNS come from [aws-foundation](https://github.com/nathan-a-reed/aws-foundation).

## Architecture

A static site built with [Astro](https://astro.build) and TypeScript. Pages ship no client-side JavaScript except where an interactive feature needs it.

```
src/pages/          Routes
src/design-system/  Tokens, themes, fonts, and components (see its README)
public/             Files served as-is
tests/e2e/          Playwright browser tests
docs/adr/           Architecture decision records
docs/standards/     Synced from engineering-standards
```

## Key decisions

- **Decisions are recorded as ADRs** in [`docs/adr/`](docs/adr), starting with [0001](docs/adr/0001-record-architecture-decisions.md).
- **Color mode and palette are independent settings** ([ADR 0002](docs/adr/0002-theming-model.md)). Palettes are written once with `light-dark()`, and a saved choice is applied before first paint by a blocking external script, so the CSP needs no inline scripts.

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

Unit tests check WCAG AA contrast for every palette and mode, and that raw colors, font sizes, and spacing stay in token files.

## License

The code is licensed under [MIT](LICENSE). Written content, images, and the résumé are © Nathan Reed, all rights reserved.
