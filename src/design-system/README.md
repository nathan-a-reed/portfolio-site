# Design system

Tokens, base styles, and components shared by every page. This directory never imports application code, so it can move to a shared package later.

```
fonts/              Inter and JetBrains Mono (woff2, SIL OFL 1.1)
tokens/scale.css    Type, space, radius, shadow, motion, and layout tokens
tokens/palettes/    One file per palette; color tokens only
tokens/color-scheme.css  Color mode rules
theme/              Theme options and the blocking script that applies a saved theme
base/               Reset, typography defaults, focus styles, motion
layout/             Container, Stack, Cluster, Grid, Section, Prose
components/         Buttons, links, cards, tags, diagrams, theme control, and more
styles.ts           Stylesheet entry, imported once by the root layout
index.ts            Public exports
```

## Rules

- Components use tokens only. Raw colors, font sizes, and spacing outside `tokens/` fail `token-usage.test.ts`.
- Use semantic color tokens (`--color-text`, `--color-accent`), never a palette's raw values.
- Layout comes from layout components and their props (`gap`, `align`, `min`, `tone`), not page-level CSS.
- Variants are `data-*` attributes styled in the component, never `style` attributes: the Content-Security-Policy allows no inline styles.
- Text pairs meet 4.5:1 and focus rings and filled controls 3:1 in every palette and mode, checked by `palettes.test.ts`.

## Theming

See [ADR 0002](../../docs/adr/0002-theming-model.md). `<html>` takes `data-mode` (`light`, `dark`, or absent for system) and `data-palette` (absent for the default). The root layout loads `theme/theme-init.js` as a blocking script in `<head>`.

### Adding a palette

1. Copy a file in `tokens/palettes/`, rename it to the new id, and change the selector and values.
2. Add the id and label to `palettes` in `theme/theme-config.ts`.
3. Run `npm test` to check contrast.

## Styleguide

`/styleguide` (in `src/styleguide/`, outside the design system so it can use site tooling) shows every token and component in every theme. It is not built for prod. New components and variants are added to it, so they get screenshot and accessibility coverage.

## Layout components

| Component | Use | Props |
|---|---|---|
| `Container` | Centered, padded column | `width`: `content`, `prose`, `narrow` |
| `Stack` | Vertical flow | `gap`, `align` |
| `Cluster` | Wrapping row | `gap`, `justify`, `align`, `wrap` |
| `Grid` | Responsive columns | `gap`, `min`: `2xs`, `xs`, `sm`, `md`, `lg` |
| `Section` | Page band with a container | `tone`, `space`, `divider`, `width` |
| `Prose` | Long-form text rhythm | `size`: `md`, `lg` |

`gap` takes a space token name (`none`, `3xs` to `4xl`). Every component accepts `as` for the element and passes other attributes through.

`Section tone="inverse"` sets `color-scheme: dark` inside the band, so nested text, links, and buttons use their dark-mode colors.

## Components

| Component | Use | Key props |
|---|---|---|
| `Button` | Actions and calls to action; a link when `href` is set | `variant`: `primary`, `secondary`, `ghost`; `size`; `icon`, `iconPosition` |
| `Link` | Inline and standalone links | `variant`: `default`, `arrow`, `quiet`; `external` |
| `Card` | Bordered content block | `padding`, `tone`, `as` |
| `Tag` | Labels and technologies | `variant`: `outline`, `soft`, `solid`, `code` |
| `StatusBadge` | Project status; shape and text, not color alone | `status`: `planning`, `in-progress`, `live`, `complete` |
| `SectionHeader` | Eyebrow, title, and description for a section | `title`, `eyebrow`, `description`, `level`, `id`, `size`; `actions` slot |
| `Icon` | Stroke icons from `components/icons.ts` | `name`, `size`, `label` (omit for decorative) |
| `Callout` | Notes and notices | `icon`, `title`, `tone` |
| `Timeline`, `TimelineItem` | Roles and dates | `period`, `title`, `subtitle`, `headingLevel` |
| `StatList` | Key figures | `items`: `{ value, label }[]` |
| `Figure` | Framed figure with caption | `caption`, `variant` |
| `DiagramNode`, `DiagramConnector` | Static architecture diagrams | `title`, `detail`, `step`, `emphasis`; `direction`, `label` |
| `ThemeControl` | Color mode and palette menu | `id` |
| `SkipLink`, `VisuallyHidden` | Accessibility helpers | `target` |

`ThemeControl` is a `<theme-control>` custom element with a native popover and radio groups. It stays hidden until its script runs, since it cannot work without JavaScript. Its logic is in `theme/theme-preference.ts`, with unit tests; `tests/e2e/theme-control.spec.ts` covers it in the browser.

`data-mode` and `data-palette` work on any element, so a block can preview another palette or mode.
