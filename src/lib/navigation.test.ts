import { describe, expect, it } from 'vitest';
import { isCurrentPath } from './navigation';

describe('isCurrentPath', () => {
  it('matches the page itself', () => {
    expect(isCurrentPath('/work', '/work')).toBe(true);
  });

  it('matches pages beneath a section', () => {
    expect(isCurrentPath('/work/nasa-rag', '/work')).toBe(true);
  });

  it('ignores a trailing slash and the .html extension', () => {
    expect(isCurrentPath('/about.html', '/about/')).toBe(true);
  });

  it('does not match a page that only shares a prefix', () => {
    expect(isCurrentPath('/workshop', '/work')).toBe(false);
  });

  it('matches home only on the home page', () => {
    expect(isCurrentPath('/work', '/')).toBe(false);
    expect(isCurrentPath('/', '/')).toBe(true);
  });

  it('never matches fragment links', () => {
    expect(isCurrentPath('/', '#contact')).toBe(false);
  });
});
