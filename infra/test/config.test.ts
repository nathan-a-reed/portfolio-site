import { describe, expect, it } from 'vitest';
import { loadConfig, stackName } from '../lib/config.ts';

describe('loadConfig', () => {
  it('includes only environments with an account ID', () => {
    expect(loadConfig({ TEST_ACCOUNT_ID: '444455556666' }).accounts).toEqual({
      test: '444455556666',
    });
  });

  it('rejects an account ID that is not 12 digits', () => {
    expect(() => loadConfig({ PROD_ACCOUNT_ID: '1234' })).toThrow(/12-digit/);
  });

  it('defaults the site directory to the repository build', () => {
    expect(loadConfig({}).siteDirectory).toMatch(/\/dist$/);
  });
});

describe('stackName', () => {
  it('follows the <Project>-<Stage>-<Purpose> form', () => {
    expect(stackName('prod', 'Web')).toBe('PortfolioSite-Prod-Web');
  });
});
