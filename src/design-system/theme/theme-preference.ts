import {
  defaultColorMode,
  defaultPalette,
  isColorMode,
  isPaletteId,
  themeStorageKeys,
  type ColorMode,
  type PaletteId,
} from './theme-config';

export interface ThemePreference {
  mode: ColorMode;
  palette: PaletteId;
}

type ThemeStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Reads the saved preference, falling back to defaults for missing, unknown, or unreadable values. */
export function readThemePreference(storage: ThemeStorage | null): ThemePreference {
  const preference: ThemePreference = { mode: defaultColorMode, palette: defaultPalette };
  if (!storage) return preference;
  try {
    const mode = storage.getItem(themeStorageKeys.mode);
    const palette = storage.getItem(themeStorageKeys.palette);
    if (isColorMode(mode)) preference.mode = mode;
    if (isPaletteId(palette)) preference.palette = palette;
  } catch {
    // Storage can throw when blocked by privacy settings; the defaults apply.
  }
  return preference;
}

/** Saves the preference. Defaults are removed rather than stored, so a future default change applies. */
export function saveThemePreference(
  storage: ThemeStorage | null,
  preference: ThemePreference,
): void {
  if (!storage) return;
  try {
    if (preference.mode === defaultColorMode) storage.removeItem(themeStorageKeys.mode);
    else storage.setItem(themeStorageKeys.mode, preference.mode);
    if (preference.palette === defaultPalette) storage.removeItem(themeStorageKeys.palette);
    else storage.setItem(themeStorageKeys.palette, preference.palette);
  } catch {
    // The choice still applies to this page view.
  }
}

/** Sets `data-mode` and `data-palette` on the root element; defaults remove the attribute. */
export function applyThemePreference(
  root: Pick<HTMLElement, 'dataset'>,
  preference: ThemePreference,
): void {
  if (preference.mode === 'system') delete root.dataset.mode;
  else root.dataset.mode = preference.mode;
  if (preference.palette === defaultPalette) delete root.dataset.palette;
  else root.dataset.palette = preference.palette;
}

/** Returns `localStorage`, or null when the browser blocks access to it. */
export function getThemeStorage(): ThemeStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
