import { expect, test } from '@playwright/test';

test.describe('work page', () => {
  test('filters projects by kind and announces the count', async ({ page }) => {
    await page.goto('/work');
    const total = await page.getByRole('article').count();
    await page.getByRole('button', { name: 'Professional' }).click();
    await expect(page.getByRole('button', { name: 'Professional' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('status')).toHaveText(
      new RegExp(`Showing \\d+ of ${String(total)} projects`),
    );
    for (const card of await page.getByRole('article').filter({ visible: true }).all()) {
      await expect(card.getByText('Professional', { exact: true })).toBeVisible();
    }
    await page.getByRole('button', { name: 'All' }).click();
    await expect(page.getByRole('article').filter({ visible: true })).toHaveCount(total);
  });

  test('opens a case study from its card', async ({ page }) => {
    await page.goto('/work');
    const firstHeading = page.getByRole('heading', { level: 2 }).first();
    const title = (await firstHeading.textContent())?.trim() ?? '';
    await firstHeading.getByRole('link').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Work');
  });
});

test.describe('work page without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('lists every project and hides the filter', async ({ page }) => {
    await page.goto('/work');
    await expect(page.getByRole('group', { name: 'Filter projects' })).toBeHidden();
    expect(await page.getByRole('article').count()).toBeGreaterThan(1);
  });
});

test.describe('case studies', () => {
  test('a work project shows the private-code notice and no repository link', async ({ page }) => {
    await page.goto('/work/sop-rag-assistant');
    await expect(page.getByText('Built for my employer, so the code is private.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Repository' })).toHaveCount(0);
  });

  test('a personal project links to its repository', async ({ page }) => {
    await page.goto('/work/personal-mcp');
    await expect(page.getByRole('main').getByRole('link', { name: 'Repository' })).toHaveAttribute(
      'href',
      /^https:\/\/github\.com\//,
    );
  });
});
