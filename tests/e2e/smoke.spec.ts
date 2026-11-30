import { expect, test } from '@playwright/test';

// Smoke tests run after every deploy (`--grep @smoke` with BASE_URL set) and in the local suite.
const deployed = Boolean(process.env.BASE_URL);
const pages = ['/', '/work', '/about'];

test.describe('smoke', { tag: '@smoke' }, () => {
  for (const path of pages) {
    test(`${path} loads with a heading`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }

  test('every project in the work list opens', async ({ page, request }) => {
    await page.goto('/work');
    const links = await page.getByRole('heading', { level: 2 }).getByRole('link').all();
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      const href = await link.getAttribute('href');
      const response = await request.get(href ?? '');
      expect(response.status(), href ?? '').toBe(200);
    }
  });

  test('an unknown path returns 404', async ({ request }) => {
    const response = await request.get('/smoke-test-missing-page');
    expect(response.status()).toBe(404);
  });

  test('responses carry the security headers', async ({ request }) => {
    test.skip(!deployed, 'Headers are set by CloudFront');
    const response = await request.get('/');
    const headers = response.headers();
    expect(headers['content-security-policy']).toContain("default-src 'self'");
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['strict-transport-security']).toContain('preload');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toBeTruthy();
  });

  test('only the test environment requires credentials', async ({ baseURL }) => {
    test.skip(!deployed, 'Credentials are checked by CloudFront');
    // Plain fetch, because Playwright request contexts inherit the configured credentials.
    const response = await fetch(new URL('/', baseURL), { redirect: 'manual' });
    const isTest = new URL(baseURL ?? '').hostname.startsWith('test.');
    expect(response.status).toBe(isTest ? 401 : 200);
    if (isTest) {
      expect(response.headers.get('www-authenticate')).toMatch(/^Basic /);
    }
  });

  test('only the test environment is marked noindex', async ({ request, baseURL }) => {
    test.skip(!deployed, 'Headers are set by CloudFront');
    const response = await request.get('/');
    const isTest = new URL(baseURL ?? '').hostname.startsWith('test.');
    expect(response.headers()['x-robots-tag']).toBe(isTest ? 'noindex' : undefined);
  });

  test('a trailing slash redirects to the clean URL', async ({ request }) => {
    test.skip(!deployed, 'Redirects are made by CloudFront');
    const response = await request.get('/about/', { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers().location).toBe('/about');
  });
});
