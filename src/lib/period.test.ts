import { describe, expect, it } from 'vitest';
import { formatPeriod } from './period';

describe('formatPeriod', () => {
  it('formats a closed range', () => {
    expect(formatPeriod('2020-03', '2022-12')).toBe('Mar 2020 – Dec 2022');
  });

  it('formats an open range', () => {
    expect(formatPeriod('2024-02', 'present')).toBe('Feb 2024 – present');
  });
});
