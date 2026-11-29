import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const sourceRoot = new URL('../../', import.meta.url).pathname;

// Token and font files are where raw values belong.
const exemptDirectories = ['design-system/tokens', 'design-system/fonts'];

const rules: { name: string; pattern: RegExp }[] = [
  { name: 'raw color', pattern: /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/i },
  { name: 'raw font size', pattern: /font-size:(?!\s*(?:var\(|inherit|100%))/ },
  {
    name: 'raw spacing',
    pattern:
      /(?:^|[\s;{])(?:margin|padding|gap|row-gap|column-gap|inset)(?:-[a-z-]+)?:[^;]*?(?<![\w.-])(?:\d*\.\d+|[1-9]\d*)(?:px|rem|em)\b/,
  },
];

function listFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) {
      return exemptDirectories.some((exempt) => path.endsWith(exempt)) ? [] : listFiles(path);
    }
    return /\.(css|astro)$/.test(entry) ? [path] : [];
  });
}

/** Returns the CSS in a file: all of a stylesheet, or the `<style>` blocks and `style` attributes of a component. */
function styleLines(path: string): { line: number; text: string }[] {
  const source = readFileSync(path, 'utf8');
  const lines = source.split('\n');
  if (path.endsWith('.css')) {
    return lines.map((text, index) => ({ line: index + 1, text }));
  }
  let inStyle = false;
  return lines.flatMap((text, index) => {
    if (/<style[\s>]/.test(text)) inStyle = true;
    const styleAttribute = /\bstyle="([^"]*)"/.exec(text)?.[1];
    const result = inStyle ? [text] : styleAttribute ? [styleAttribute] : [];
    if (text.includes('</style>')) inStyle = false;
    return result.map((css) => ({ line: index + 1, text: css }));
  });
}

describe('token usage', () => {
  it('keeps raw colors, font sizes, and spacing in token files', () => {
    const violations = listFiles(sourceRoot).flatMap((path) =>
      styleLines(path).flatMap(({ line, text }) =>
        rules
          .filter(({ pattern }) => pattern.test(text.replace(/\/\*.*?\*\//g, '')))
          .map(
            ({ name }) => `${relative(sourceRoot, path)}:${String(line)} ${name}: ${text.trim()}`,
          ),
      ),
    );
    expect(violations).toEqual([]);
  });
});
