import type { Page } from '@playwright/test';
import { palettes } from '../../src/design-system/theme/theme-config';

export const themeMatrix = palettes.flatMap((palette) =>
  (['light', 'dark'] as const).map((mode) => ({ palette: palette.id, mode })),
);

/** Saves a theme preference before the page loads, as the theme control would. */
export async function useTheme(page: Page, theme: (typeof themeMatrix)[number]): Promise<void> {
  await page.addInitScript(({ mode, palette }) => {
    window.localStorage.setItem('theme-mode', mode);
    window.localStorage.setItem('theme-palette', palette);
  }, theme);
}
