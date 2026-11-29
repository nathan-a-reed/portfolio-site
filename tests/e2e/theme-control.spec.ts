import { expect, test, type Page } from '@playwright/test';

const root = (page: Page) => page.locator('html');

async function openThemeSettings(page: Page) {
  await page.getByRole('button', { name: 'Theme settings' }).click();
  await expect(page.getByRole('group', { name: 'Color mode' })).toBeVisible();
}

test.describe('theme control', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('switches to dark mode', async ({ page }) => {
    await openThemeSettings(page);
    await page.getByRole('radio', { name: 'Dark' }).check();
    await expect(root(page)).toHaveAttribute('data-mode', 'dark');
  });

  test('keeps the chosen palette after a reload', async ({ page }) => {
    await openThemeSettings(page);
    await page.getByRole('radio', { name: 'Ember' }).check();
    await page.reload();
    await expect(root(page)).toHaveAttribute('data-palette', 'ember');
    await openThemeSettings(page);
    await expect(page.getByRole('radio', { name: 'Ember' })).toBeChecked();
  });

  test('returns to the system mode and forgets the saved mode', async ({ page }) => {
    await openThemeSettings(page);
    await page.getByRole('radio', { name: 'Dark' }).check();
    await page.getByRole('radio', { name: 'System' }).check();
    await expect(root(page)).not.toHaveAttribute('data-mode');
    expect(await page.evaluate(() => localStorage.getItem('theme-mode'))).toBeNull();
  });

  test('works from the keyboard', async ({ page }) => {
    await page.getByRole('button', { name: 'Theme settings' }).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('radio', { name: 'System' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(root(page)).toHaveAttribute('data-mode', 'light');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('group', { name: 'Color mode' })).toBeHidden();
  });
});

test.describe('theme control without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('is hidden because it cannot work', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Theme settings' })).toBeHidden();
  });
});
