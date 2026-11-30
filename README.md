# portfolio-site

Source for `nathanreed.dev`: background, experience, and projects, with links to each project's live demo and repository.

**Status:** the design system, pages, hosting infrastructure, and deploy pipeline are in place; the site is not yet launched.

## Standards

Work in this repository follows [CONTRIBUTING.md](CONTRIBUTING.md) and the shared standards in [`docs/standards/`](docs/standards), synced from [engineering-standards](https://github.com/nathan-a-reed/engineering-standards). Shared AWS accounts, deployment roles, and DNS come from [aws-foundation](https://github.com/nathan-a-reed/aws-foundation).

## Architecture

A static site built with [Astro](https://astro.build) and TypeScript, hosted on S3 behind CloudFront. Pages ship no client-side JavaScript except where an interactive feature needs it.

```mermaid
flowchart LR
  visitor["Visitor"] --> cloudfront["CloudFront<br/>security headers · clean URLs"]
  cloudfront -- "origin access control" --> bucket["S3 bucket<br/>built site"]
  zone["Route 53 zone<br/>from aws-foundation"] -. "alias records" .-> cloudfront
  build["npm run build<br/>dist/"] -- "cdk deploy" --> bucket
```

| Stack | Account | Contains |
|---|---|---|
| `PortfolioSite-Test-Web` | Test | Bucket, distribution, certificate, and records for `test.nathanreed.dev` (`noindex`) |
| `PortfolioSite-Prod-Web` | Prod | The same for `nathanreed.dev`, with `www` redirecting to the apex |

```
src/pages/          Routes
src/content/        Projects (Markdown) and experience (YAML), validated by schemas
src/config/         Site profile and navigation shared by every page
src/layouts/        Page shells: head metadata, header, footer
src/components/     Site header, footer, and SEO head
src/design-system/  Tokens, themes, fonts, and components (see its README)
public/             Files served as-is
infra/              CDK app that hosts the site
tests/e2e/          Playwright browser tests
docs/adr/           Architecture decision records
docs/standards/     Synced from engineering-standards
```

## Key decisions

- **Decisions are recorded as ADRs** in [`docs/adr/`](docs/adr), starting with [0001](docs/adr/0001-record-architecture-decisions.md).
- **Every component is checked in all six themes** ([ADR 0003](docs/adr/0003-browser-accessibility-and-visual-tests.md)): the `/styleguide` page, built outside prod, is scanned with axe and compared with reference screenshots.
- **Search metadata comes from one component and the sitemap from `@astrojs/sitemap`** ([ADR 0004](docs/adr/0004-sitemap-and-search-metadata.md)). `robots.txt` disallows crawling everywhere except prod.
- **Deploys go through GitHub Actions with OIDC** ([ADR 0006](docs/adr/0006-deploy-pipeline.md)): test on every merge, prod by manual dispatch from `main`, each followed by smoke tests and Lighthouse.
- **Hosting is a private S3 bucket behind CloudFront** ([ADR 0005](docs/adr/0005-static-hosting-on-s3-and-cloudfront.md)), with a strict CSP, HSTS preload, clean URLs from a CloudFront Function, and immutable caching for fingerprinted assets.
- **Test requires a username and password** ([ADR 0007](docs/adr/0007-test-site-access.md)): basic authentication in the CloudFront Function, checked against a hash in a CloudFront KeyValueStore that is set outside CDK.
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

Pull requests run the `CI` workflow: format check, lint, type check, unit tests, build, Playwright browser tests, and the infrastructure job (CDK lint, type check, assertion tests, and `cdk synth` with cdk-nag).

Unit tests check WCAG AA contrast for every palette and mode, and that raw colors, font sizes, and spacing stay in token files. Browser tests scan every page and the styleguide for accessibility violations, compare styleguide screenshots in all six themes, and exercise the theme control.

The design system can be browsed at `http://localhost:4321/styleguide` while the dev server runs. After an intended visual change, regenerate the reference screenshots with `npx playwright test --update-snapshots=all` (after `npm run build`) and review the image diff.

## Infrastructure

The CDK app in `infra/` is a separate npm project. It reads account IDs from `TEST_ACCOUNT_ID` and `PROD_ACCOUNT_ID` (an environment without one is left out) and packages the built `dist/`.

```bash
SITE_ENV=test npm run build
cd infra
npm ci
npm test
TEST_ACCOUNT_ID=444455556666 npm run synth
```

The hosted zones and deployment roles come from [aws-foundation](https://github.com/nathan-a-reed/aws-foundation) through the `/foundation/dns/*` SSM parameters.

## Deployment

| Workflow | Runs | Does |
|---|---|---|
| `CI` | Every pull request | Format, lint, type checks, unit tests, build, browser tests, and the infrastructure job; deploys nothing |
| `Deploy test` | Every push to `main` | Builds with `SITE_ENV=test`, deploys `PortfolioSite-Test-*`, then runs smoke tests and Lighthouse against `https://test.nathanreed.dev` |
| `Deploy prod` | Started manually from `main` | Builds with `SITE_ENV=prod`, deploys `PortfolioSite-Prod-*`, then runs smoke tests and Lighthouse against `https://nathanreed.dev` |

Deploys authenticate through the OIDC deployment roles from `aws-foundation`; no AWS keys are stored in GitHub ([ADR 0006](docs/adr/0006-deploy-pipeline.md)). Each GitHub environment (`test`, `prod`) needs the variables `AWS_ACCOUNT_ID` and `AWS_DEPLOY_ROLE_ARN`, and `prod` must allow deployments only from `main`.

The test site requires a username and password ([ADR 0007](docs/adr/0007-test-site-access.md)). To set or change them, run `scripts/set-test-credential.sh` with AWS credentials for the test account. It generates a random password and prints it once; save it in a password manager, and store the username and password as the `SITE_USERNAME` and `SITE_PASSWORD` secrets of the `test` GitHub environment, which the post-deploy checks sign in with. Until the credential is set, test denies every request.

`cdk deploy` uploads the build and invalidates the distribution's cached HTML. Lighthouse fails the run if any page scores below 95 in any category on mobile; run it locally with `npm run lighthouse -- <url>`.

## Cost

Expected to be a few dollars a month or less: CloudFront requests and transfer (price class 100), S3 storage, Route 53 queries, and the content deployment function. The certificate is free.

## License

The code is licensed under [MIT](LICENSE). Written content, images, and the résumé are © Nathan Reed, all rights reserved.
