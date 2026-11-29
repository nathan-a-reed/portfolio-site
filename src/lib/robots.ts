/** robots.txt for a deployment: prod is crawlable and lists the sitemap; every other environment is not. */
export function robotsTxt(environment: 'development' | 'test' | 'prod', site: URL): string {
  if (environment !== 'prod') {
    return 'User-agent: *\nDisallow: /\n';
  }
  return `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`;
}
