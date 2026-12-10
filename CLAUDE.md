# CLAUDE.md: Portfolio site / portfolio-site

## Project

Source for `nathanreed.dev`: background, experience, and projects, with links to each project's live demo and repository. Hiring managers and engineers are the audience.

| | |
|---|---|
| Jira project | `PORT`: https://nathan-a-reed.atlassian.net/browse/PORT. Repository setup work is tracked in `FND`. |
| Confluence space | `ENG` (Engineering): https://nathan-a-reed.atlassian.net/wiki/spaces/ENG |
| Default branch | `main` |
| Related repos | `aws-foundation` (accounts, deployment roles, DNS), `engineering-standards` (source of `docs/standards/`) |

## Standards

@CONTRIBUTING.md
@docs/standards/agent-workflow.md
@docs/standards/engineering.md
@docs/standards/security.md
@docs/standards/aws.md
@docs/standards/frontend.md

## Jira workflow

| Status | Transition to reach it |
|---|---|
| To Do | To Do |
| In Progress | In Progress |
| In Review | In Review |
| Done | Done |

Issue types: Epic, Story, Task, Bug, Subtask

## Tech stack

- Site: Astro 7 with TypeScript (`astro/tsconfigs/strictest`), static output; Node.js 24
- Quality: ESLint (`typescript-eslint` strict type-checked, `eslint-plugin-astro` with `jsx-a11y`), Prettier
- Infrastructure: AWS CDK in TypeScript, strict mode, in `infra/` (its own npm project); S3 behind CloudFront
- CI/CD: GitHub Actions; `Deploy test` on push to `main`, `Deploy prod` by manual dispatch from `main`, both through OIDC ([ADR 0006](docs/adr/0006-deploy-pipeline.md))

## Commands

| Command | Does |
|---|---|
| `npm ci` | Install from the lockfile |
| `npm run dev` | Dev server at `http://localhost:4321` |
| `npm run build` | Static build into `dist/` |
| `npm run check` | `astro check` type checking |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright tests against the built site (run `npm run build` first); set `BASE_URL` to test a deployed site |
| `npm run lighthouse -- <url>` | Lighthouse CI on every page; fails below 95 in any category; set `SITE_USERNAME` and `SITE_PASSWORD` for test |
| `BASE_URL=<url> npx playwright test --grep @smoke` | Post-deploy smoke tests; set `SITE_USERNAME` and `SITE_PASSWORD` for test |
| `cd infra && npm ci && npm test` | CDK assertion tests and cdk-nag |
| `cd infra && npm run synth` | `cdk synth` of every stage with cdk-nag; needs `TEST_ACCOUNT_ID` or `PROD_ACCOUNT_ID` and a built `dist/` |
| `npx playwright test --update-snapshots=all` | Regenerate styleguide reference screenshots after an intended visual change |
| `npm run format` / `npm run format:check` | Prettier |

## Architecture

```
src/pages/          Routes
src/design-system/  Tokens, themes, fonts, base styles, components (see its README)
src/components/     Site chrome: SiteHeader, SiteFooter, SeoHead
src/layouts/        BaseLayout (head, header, footer), PageLayout, CaseStudyLayout
src/content/        Content collections: projects (Markdown) and experience (YAML)
src/config/         Site profile (`site.ts`) and navigation
src/lib/            Formatting and sorting helpers
public/             Files served as-is
infra/              CDK app: bin/app.ts, lib/config.ts, lib/stages, lib/stacks, lib/functions (CloudFront Functions), test
```

Theming: `data-mode` and `data-palette` on `<html>`, palettes written with `light-dark()`, saved preference applied by the blocking `theme-init.js`. See `docs/adr/0002-theming-model.md`.

Hosting ([ADR 0005](docs/adr/0005-static-hosting-on-s3-and-cloudfront.md)): one `PortfolioSite-<Stage>-Web` stack per environment with a private S3 bucket behind CloudFront. A CloudFront Function maps clean URLs to `.html` files and redirects `www` and trailing slashes. The CSP is defined in `infra/lib/stacks/web-stack.ts`; a new third-party script or style host must be added there. Test embeds the chat widget from `chat-widget` (`src/config/chat-widget.ts`); its origin is set per environment as `chatWidgetOrigin` in `infra/lib/config.ts`, which adds it to the CSP's `script-src` and `frame-src` and delegates the microphone to it. Test requires HTTP basic credentials, checked by the same function against a hash in a CloudFront KeyValueStore ([ADR 0007](docs/adr/0007-test-site-access.md)).

Import aliases: `@design-system/*`, `@components/*`, `@layouts/*`, `@content/*`.

`SITE_ENV` (`development` default, `test`, `prod`; declared with `astro:env`) selects the deployment. `/styleguide` is built for every environment except `prod`, `prod` leaves out projects with `status: planning` (`isPublished` in `src/lib/projects.ts`), and `robots.txt` disallows crawling outside `prod`.

Every page uses `BaseLayout` (or a layout built on it), which sets the title, description, canonical URL, Open Graph tags, and `Person` JSON-LD ([ADR 0004](docs/adr/0004-sitemap-and-search-metadata.md)). The build may contain no inline scripts other than JSON-LD, no `<style>` elements, and no `style` attributes; `tests/e2e/static-output.spec.ts` enforces this.

Tests: unit tests sit beside the code (`*.test.ts`); browser tests are in `tests/e2e/`. `@playwright/test` is pinned to the version whose Chromium is preinstalled in the cloud development environment.

Pages build as `<page>.html` (`build.format: 'file'`) with `trailingSlash: 'never'`.

`eslint-plugin-jsx-a11y` declares ESLint 9 as its peer; an npm `overrides` entry lets it install with ESLint 10, which `eslint-plugin-astro` requires. Remove the override once `jsx-a11y` supports ESLint 10.

Rules:

- Shared AWS resources come from `aws-foundation` through the SSM contract in `docs/standards/aws.md`. Do not create or change them here.
- The prod site serves `nathanreed.dev`, with `www` redirecting to the apex. Test serves `test.nathanreed.dev` and returns `X-Robots-Tag: noindex`.
- The design system lives in `src/design-system/` and never imports application code.
- Projects and experience are content collections; adding a project means adding a content file.
- Schemas are in `src/content/schemas.ts`. Projects are `kind: personal` (status required; optional `repo` and `demo`) or `kind: work` (employer and role required; links rejected because the code is private).
- Work entries describe architecture at a high level only: no client data, firm documents, account identifiers, resource names, or security configuration.
- Content comes from the owner's career records; only confirmed facts are published. Unconfirmed figures are left out, not estimated.

## Conventions

- Commit scopes: `web`, `content`, `infra`, `ci`, `docs`
- Avoid: client-side JavaScript outside interactive islands, `fromLookup` methods, hardcoded physical names

## Testing

- Requirements: as defined in `docs/standards/frontend.md`; Lighthouse 95 or higher in every category on mobile
- Accessibility: axe scans (`@axe-core/playwright`) of every page and of the styleguide in all six themes must report no violations
- Visual: styleguide screenshots in all six themes ([ADR 0003](docs/adr/0003-browser-accessibility-and-visual-tests.md))
- External services: none; smoke tests (`@smoke`) and Lighthouse run against each environment after deploy
- Known flaky tests: None.

## Configuration and secrets

- The `test` GitHub environment holds `SITE_USERNAME` and `SITE_PASSWORD`, the test site credentials used by the post-deploy checks. The matching hash is set with `scripts/set-test-credential.sh`, never through CDK.
- No local variables yet. They will be documented in `.env.example`. Never commit `.env`.

## Pull requests

- Required CI checks: `PR hygiene / PR hygiene`, `CI / Quality`, `CI / Tests`, `CI / Build`, `CI / End-to-end`, `CI / Infrastructure`
- Merge strategy: squash merge

## Confluence page map

When asked for a Confluence update, these are the pages to change:

| Change | Page |
|---|---|
| Pages or project entries | Portfolio site content plan: https://nathan-a-reed.atlassian.net/wiki/spaces/ENG/pages/1835045 |
| Release | Release notes: https://nathan-a-reed.atlassian.net/wiki/spaces/ENG/pages/1376290 |

## Restrictions and known issues

- Do not edit `docs/standards/` here. Change `engineering-standards`, then sync.
- Written content, images, and the résumé are not MIT licensed; see the README.

## Overrides of standards

- `docs/standards/frontend.md` says light and dark follow `prefers-color-scheme`. Here, `prefers-color-scheme` is the default and visitors can override it with a saved choice ([ADR 0002](docs/adr/0002-theming-model.md)).
