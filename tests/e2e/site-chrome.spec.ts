import { expect, test } from '@playwright/test';

test.describe('site chrome', () => {
  test('gives the home page a title, description, and canonical URL', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Nathan Reed');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://nathanreed.dev/',
    );
  });

  test('skips to the main content from the keyboard', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: 'Skip to content' });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });

  test('reaches every primary navigation link from the keyboard', async ({ page }) => {
    await page.goto('/');
    const navigation = page.getByRole('navigation', { name: 'Primary' });
    for (const name of ['Work', 'About', 'Contact']) {
      await navigation.getByRole('link', { name }).focus();
      await expect(navigation.getByRole('link', { name })).toBeFocused();
    }
  });

  test('links to the contact section in the footer', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Contact' })
      .click();
    await expect(page.getByRole('heading', { name: /Hiring for AI/ })).toBeInViewport();
    await expect(page.getByRole('link', { name: 'nathan@nathanreed.dev' })).toHaveAttribute(
      'href',
      'mailto:nathan@nathanreed.dev',
    );
  });

  test('fits a 320 px wide screen without horizontal scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Work' }),
    ).toBeVisible();
  });
});
