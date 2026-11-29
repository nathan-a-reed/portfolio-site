import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

// Checks the build in dist/ against the Content-Security-Policy, which allows no inline scripts or styles.
const distDirectory = new URL('../../dist/', import.meta.url).pathname;

function htmlFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return entry.endsWith('.html') ? [path] : [];
  });
}

test.describe('static output', () => {
  test.skip(Boolean(process.env.BASE_URL), 'Checks the local build only');

  test('has no inline scripts, style elements, or style attributes', () => {
    const files = htmlFiles(distDirectory);
    expect(files.length).toBeGreaterThan(0);
    const problems = files.flatMap((file) => {
      const html = readFileSync(file, 'utf8');
      const inlineScripts = [
        ...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>/g),
      ];
      return [
        ...inlineScripts.map(() => `${file}: inline script`),
        ...(/<style[\s>]/.test(html) ? [`${file}: style element`] : []),
        ...(/\sstyle=/.test(html) ? [`${file}: style attribute`] : []),
      ];
    });
    expect(problems).toEqual([]);
  });
});
