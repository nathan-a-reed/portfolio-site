/**
 * Theme options shared by the theme control and tests. Adding a palette means adding an entry
 * here and a matching `tokens/palettes/<id>.css` file.
 */
export const palettes = [
  { id: 'graphite', label: 'Graphite' },
  { id: 'evergreen', label: 'Evergreen' },
  { id: 'ember', label: 'Ember' },
] as const;

export type PaletteId = (typeof palettes)[number]['id'];

export const defaultPalette: PaletteId = 'graphite';

export const colorModes = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
] as const;

export type ColorMode = (typeof colorModes)[number]['id'];

export const defaultColorMode: ColorMode = 'system';

/** `localStorage` keys. `theme-init.js` reads the same keys and must be kept in step. */
export const themeStorageKeys = {
  mode: 'theme-mode',
  palette: 'theme-palette',
} as const;

export function isPaletteId(value: unknown): value is PaletteId {
  return palettes.some((palette) => palette.id === value);
}

export function isColorMode(value: unknown): value is ColorMode {
  return colorModes.some((mode) => mode.id === value);
}
