import { describe, expect, it } from 'vitest';
import { contrastRatio, parseOklch } from './color-contrast';

describe('contrastRatio', () => {
  it('returns 21 for black on white', () => {
    expect(contrastRatio(parseOklch('0% 0 0'), parseOklch('100% 0 0'))).toBeCloseTo(21, 1);
  });

  it('returns 1 for identical colors', () => {
    const gray = parseOklch('60% 0 0');
    expect(contrastRatio(gray, gray)).toBeCloseTo(1, 5);
  });

  it('matches the WCAG ratio for a known sRGB pair', () => {
    // #767676 on white is the classic 4.54:1 gray; it is oklch(56.6% 0 0).
    expect(contrastRatio(parseOklch('56.6% 0 0'), parseOklch('100% 0 0'))).toBeCloseTo(4.54, 1);
  });
});

describe('parseOklch', () => {
  it('reads percentage lightness and ignores alpha', () => {
    expect(parseOklch('48% 0.19 264 / 50%')).toEqual({ lightness: 0.48, chroma: 0.19, hue: 264 });
  });

  it('rejects values that are not oklch components', () => {
    expect(() => parseOklch('red')).toThrow();
  });
});
