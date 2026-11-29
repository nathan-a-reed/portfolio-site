# 0003: Browser accessibility and visual tests

## Status

Accepted

## Context

The design system has three palettes and two color modes, so every component appears in six themes. Contrast between token pairs is unit tested ([ADR 0002](0002-theming-model.md)), but that does not catch problems in rendered pages: missing names, wrong roles, contrast where components combine tokens, or a component that breaks visually in one theme. `docs/standards/frontend.md` sets WCAG 2.2 AA as the baseline.

## Decision

- **A styleguide page** at `/styleguide` renders every token group, component, and variant. It is built when `SITE_ENV` is `development` or `test`, never `prod`, and has `noindex`. CI builds with `SITE_ENV=prod` and fails if the page is present.
- **Accessibility scans use `@axe-core/playwright`** (development dependency) on the styleguide in all six themes and on each site page, with the WCAG 2.0, 2.1, and 2.2 A and AA rule tags. Any violation fails the test.
- **Screenshot tests** compare the styleguide in all six themes with reference images in `tests/e2e/styleguide.spec.ts-snapshots/`, allowing a 1% pixel difference for anti-aliasing.
- `@playwright/test` is pinned to the version whose Chromium is preinstalled in the cloud development environment, so reference images made there match CI.

## Alternatives

- **Lighthouse accessibility audits only:** already planned for deployed pages, but they score rather than fail on each issue, and run after deploy instead of on every pull request.
- **Writing accessibility checks ourselves:** covers only what we think of; axe-core encodes hundreds of WCAG checks and is maintained by Deque.
- **Storybook for the component catalog:** a richer catalog, but a large dependency tree and a second build system for a small set of Astro components.

## Consequences

- `@axe-core/playwright` and `axe-core` are licensed MPL-2.0, a weak copyleft license. They are development dependencies and are not shipped to visitors, so the license places no obligations on the site.
- Intended visual changes need new reference images: run `npx playwright test --update-snapshots` and review the image diff in the pull request.
- Upgrading Playwright changes Chromium, which may change rendering and require new reference images.
