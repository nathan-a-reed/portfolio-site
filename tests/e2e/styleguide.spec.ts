import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { themeMatrix, useTheme } from './theme-matrix';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const theme of themeMatrix) {
  test.describe(`styleguide in ${theme.palette} ${theme.mode}`, () => {
    test.beforeEach(async ({ page }) => {
      await useTheme(page, theme);
      await page.goto('/styleguide');
      await page.evaluate(() => document.fonts.ready);
    });

    test('matches the reference screenshot', async ({ page }) => {
      await expect(page).toHaveScreenshot(`styleguide-${theme.palette}-${theme.mode}.png`, {
        fullPage: true,
        animations: 'disabled',
        maxDiffPixelRatio: 0.01,
      });
    });

    test('has no accessibility violations', async ({ page }) => {
      const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
      expect(
        results.violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map((node) => node.target),
        })),
      ).toEqual([]);
    });
  });
}
