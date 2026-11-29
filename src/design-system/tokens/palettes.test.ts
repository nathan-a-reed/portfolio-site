import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { palettes } from '../theme/theme-config';
import { contrastRatio, parseOklch, type Oklch } from './color-contrast';

const palettesDirectory = new URL('./palettes/', import.meta.url);

type ModeColors = Record<string, Oklch>;

function color(colors: ModeColors, token: string): Oklch {
  const value = colors[token];
  if (!value) throw new Error(`Missing --color-${token}`);
  return value;
}

function readPalette(id: string): { light: ModeColors; dark: ModeColors } {
  const css = readFileSync(new URL(`${id}.css`, palettesDirectory), 'utf8');
  const light: ModeColors = {};
  const dark: ModeColors = {};
  for (const match of css.matchAll(
    /--color-([a-z-]+):\s*light-dark\(\s*oklch\(([^)]+)\),\s*oklch\(([^)]+)\)\s*\)/g,
  )) {
    const [, token, lightValue, darkValue] = match;
    if (token && lightValue && darkValue) {
      light[token] = parseOklch(lightValue);
      dark[token] = parseOklch(darkValue);
    }
  }
  return { light, dark };
}

// Text pairs need 4.5:1 (WCAG 1.4.3); focus rings and filled controls need 3:1 (WCAG 1.4.11).
const requiredContrast: [foreground: string, background: string, minimum: number][] = [
  ['text', 'bg', 4.5],
  ['text', 'surface', 4.5],
  ['text', 'surface-sunken', 4.5],
  ['text-muted', 'bg', 4.5],
  ['text-muted', 'surface', 4.5],
  ['text-muted', 'surface-sunken', 4.5],
  ['accent-text', 'bg', 4.5],
  ['accent-text', 'surface', 4.5],
  ['accent-text', 'accent-soft', 4.5],
  ['on-accent', 'accent', 4.5],
  ['on-accent', 'accent-hover', 4.5],
  ['inverse-text', 'inverse-surface', 4.5],
  ['inverse-text-muted', 'inverse-surface', 4.5],
  ['warning-text', 'warning-soft', 4.5],
  ['warning-text', 'surface', 4.5],
  ['accent', 'bg', 3],
  ['focus', 'bg', 3],
  ['focus', 'surface', 3],
  ['focus', 'surface-sunken', 3],
];

const combinations = palettes.flatMap((palette) =>
  (['light', 'dark'] as const).map((mode) => ({ palette: palette.id, mode })),
);

describe('palettes', () => {
  it('has one token file for each configured palette', () => {
    const files = readdirSync(palettesDirectory)
      .filter((file) => file.endsWith('.css'))
      .map((file) => file.replace(/\.css$/, ''))
      .sort();
    expect(files).toEqual(palettes.map((palette) => palette.id).sort());
  });

  it.each(combinations)('defines every required token in $palette $mode', ({ palette, mode }) => {
    const colors = readPalette(palette)[mode];
    const required = new Set(
      requiredContrast.flatMap(([foreground, background]) => [foreground, background]),
    );
    expect([...required].filter((token) => !(token in colors))).toEqual([]);
  });

  it.each(combinations)('meets WCAG AA contrast in $palette $mode', ({ palette, mode }) => {
    const colors = readPalette(palette)[mode];
    const failures = requiredContrast
      .map(([foreground, background, minimum]) => {
        const ratio = contrastRatio(color(colors, foreground), color(colors, background));
        return { pair: `${foreground} on ${background}`, ratio: Number(ratio.toFixed(2)), minimum };
      })
      .filter(({ ratio, minimum }) => ratio < minimum);
    expect(failures).toEqual([]);
  });
});
