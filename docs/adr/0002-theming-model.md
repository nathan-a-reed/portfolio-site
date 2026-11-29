# 0002: Theming model

## Status

Accepted

## Context

The site offers a color mode (system, light, dark) that visitors can override, and three color palettes. `docs/standards/frontend.md` says light and dark follow `prefers-color-scheme`, and `docs/standards/security.md` requires a Content-Security-Policy that does not allow inline scripts. A saved preference must apply before first paint, or pages flash the wrong theme.

## Decision

- **Two independent settings on `<html>`:** `data-mode` (`light` or `dark`; absent means system) and `data-palette` (absent means the default, Graphite).
- **Palettes are color tokens only.** Each file in `src/design-system/tokens/palettes/` sets the same semantic tokens (`--color-bg`, `--color-text`, `--color-accent`, and so on) on `:root[data-palette='<id>']`. The default palette also applies to `:root`.
- **Each color is written once per palette with `light-dark()`.** Mode is controlled by `color-scheme`: `light dark` by default, and `light` or `dark` when `data-mode` is set. This avoids a separate rule set for every mode and palette combination.
- **Colors are authored in OKLCH**, so lightness steps are perceptually even across hues.
- **A saved preference is applied by a blocking external script** in `<head>` (`theme-init.js`), emitted as a fingerprinted file rather than inlined, so the CSP can stay at `script-src 'self'`. It reads `localStorage` and sets the two attributes. If storage is unavailable or JavaScript is off, the system mode and default palette apply.
- **Contrast is tested.** A unit test reads every palette file and checks WCAG AA contrast for each text and control pair in both modes.
- **Fonts:** Inter and JetBrains Mono, Latin subset, variable weight, self-hosted as two `woff2` files. A metric-adjusted Arial fallback keeps the font swap from shifting layout.

## Alternatives

- **Follow `prefers-color-scheme` only:** no script, but visitors cannot override the mode.
- **Separate rule sets per mode (`[data-mode='dark'][data-palette='ember']`) and a media query:** works in older browsers, but needs six blocks per palette and duplicates the system-preference logic.
- **Inline `<head>` script:** the usual approach, but it needs `'unsafe-inline'` or a hash in the CSP, and the hash changes with every edit.
- **Cookie and server-rendered attributes:** no script, but the site is static and has no server to read the cookie.

## Consequences

- `light-dark()` needs Chrome 123, Firefox 120, or Safari 17.5 and later. Older browsers get no colors from the palette tokens.
- The blocking script adds one small request to every first visit. It is cached as immutable.
- Adding a palette means adding one token file and one entry in `theme-config.ts`; a test fails if they diverge.
- This deviates from the frontend standard's rule that light and dark follow `prefers-color-scheme`; `CLAUDE.md` records the override.
