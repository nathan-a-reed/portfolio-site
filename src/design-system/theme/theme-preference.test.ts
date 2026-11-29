import { describe, expect, it } from 'vitest';
import { applyThemePreference, readThemePreference, saveThemePreference } from './theme-preference';

function createStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
}

const throwingStorage = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
  removeItem: () => {
    throw new Error('blocked');
  },
};

describe('readThemePreference', () => {
  it('returns the saved mode and palette', () => {
    const storage = createStorage({ 'theme-mode': 'dark', 'theme-palette': 'ember' });
    expect(readThemePreference(storage)).toEqual({ mode: 'dark', palette: 'ember' });
  });

  it('falls back to defaults for unknown values', () => {
    const storage = createStorage({ 'theme-mode': 'sepia', 'theme-palette': 'neon' });
    expect(readThemePreference(storage)).toEqual({ mode: 'system', palette: 'graphite' });
  });

  it('falls back to defaults when storage throws', () => {
    expect(readThemePreference(throwingStorage)).toEqual({ mode: 'system', palette: 'graphite' });
  });
});

describe('saveThemePreference', () => {
  it('stores non-default choices', () => {
    const storage = createStorage();
    saveThemePreference(storage, { mode: 'light', palette: 'evergreen' });
    expect(Object.fromEntries(storage.values)).toEqual({
      'theme-mode': 'light',
      'theme-palette': 'evergreen',
    });
  });

  it('removes keys when the defaults are chosen', () => {
    const storage = createStorage({ 'theme-mode': 'dark', 'theme-palette': 'ember' });
    saveThemePreference(storage, { mode: 'system', palette: 'graphite' });
    expect(storage.values.size).toBe(0);
  });

  it('does not throw when storage is blocked', () => {
    expect(() => {
      saveThemePreference(throwingStorage, { mode: 'dark', palette: 'ember' });
    }).not.toThrow();
  });
});

describe('applyThemePreference', () => {
  it('sets attributes for non-default choices', () => {
    const root = { dataset: {} as DOMStringMap };
    applyThemePreference(root, { mode: 'dark', palette: 'ember' });
    expect(root.dataset).toEqual({ mode: 'dark', palette: 'ember' });
  });

  it('removes attributes for system mode and the default palette', () => {
    const root = { dataset: { mode: 'dark', palette: 'ember' } as DOMStringMap };
    applyThemePreference(root, { mode: 'system', palette: 'graphite' });
    expect(root.dataset).toEqual({});
  });
});
