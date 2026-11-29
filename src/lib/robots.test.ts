import { describe, expect, it } from 'vitest';
import { robotsTxt } from './robots';

const site = new URL('https://nathanreed.dev');

describe('robotsTxt', () => {
  it('disallows all crawling outside prod', () => {
    expect(robotsTxt('test', site)).toBe('User-agent: *\nDisallow: /\n');
  });

  it('allows crawling in prod and points to the sitemap', () => {
    expect(robotsTxt('prod', site)).toContain('Sitemap: https://nathanreed.dev/sitemap-index.xml');
    expect(robotsTxt('prod', site)).not.toContain('Disallow');
  });
});
