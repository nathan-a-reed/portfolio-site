// Applies the saved color mode and palette before first paint. Loaded as a blocking external
// script (not inline) so the Content-Security-Policy can disallow inline scripts. Storage keys
// match `themeStorageKeys` in theme-config.ts.
(() => {
  const root = document.documentElement;
  try {
    const mode = window.localStorage.getItem('theme-mode');
    const palette = window.localStorage.getItem('theme-palette');
    if (mode === 'light' || mode === 'dark') {
      root.dataset.mode = mode;
    }
    if (palette && /^[a-z-]{1,32}$/.test(palette)) {
      root.dataset.palette = palette;
    }
  } catch {
    // Storage can be unavailable (privacy settings); the defaults apply.
  }
})();
