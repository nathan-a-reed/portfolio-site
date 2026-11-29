/** OKLCH color as authored in the palette files: lightness 0–1, chroma, hue in degrees. */
export interface Oklch {
  lightness: number;
  chroma: number;
  hue: number;
}

/** Parses the inside of `oklch(...)`, for example `48% 0.19 264`. Alpha is ignored. */
export function parseOklch(value: string): Oklch {
  const [lightness, chroma, hue] = value.split('/')[0]?.trim().split(/\s+/) ?? [];
  if (lightness === undefined || chroma === undefined || hue === undefined) {
    throw new Error(`Not an oklch() value: ${value}`);
  }
  return {
    lightness: lightness.endsWith('%') ? Number.parseFloat(lightness) / 100 : Number(lightness),
    chroma: Number(chroma),
    hue: Number(hue),
  };
}

const clamp = (channel: number): number => Math.min(1, Math.max(0, channel));

/** Converts to linear-light sRGB, clamped to the sRGB gamut, using Björn Ottosson's OKLab matrices. */
function toLinearSrgb({ lightness, chroma, hue }: Oklch): [number, number, number] {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

/** WCAG 2.x relative luminance. */
export function relativeLuminance(color: Oklch): number {
  const [red, green, blue] = toLinearSrgb(color);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** WCAG 2.x contrast ratio, from 1 to 21. */
export function contrastRatio(foreground: Oklch, background: Oklch): number {
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)].sort(
    (first, second) => second - first,
  ) as [number, number];
  return (lighter + 0.05) / (darker + 0.05);
}
