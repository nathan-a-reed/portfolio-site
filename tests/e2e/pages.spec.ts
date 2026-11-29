import { expect, test } from '@playwright/test';

test('the about page lists every role from the experience collection', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Nathan');
  const timeline = page.getByRole('list', { name: 'Experience' });
  await expect(
    timeline.getByRole('heading', { name: 'Data Analyst and Systems Support' }),
  ).toBeVisible();
  await expect(
    timeline.getByRole('heading', { name: 'Information Technology Consultant' }),
  ).toBeVisible();
});

test('an unknown path returns the not-found page with a 404 status', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: 'Home' })).toHaveAttribute(
    'href',
    '/',
  );
});
