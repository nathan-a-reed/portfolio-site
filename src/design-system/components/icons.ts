/** Stroke icons on a 24 × 24 grid, drawn with `currentColor`. Each entry is a list of SVG elements. */
export const icons = {
  'arrow-right': ['<path d="M5 12h14"/>', '<path d="m13 6 6 6-6 6"/>'],
  'arrow-up-right': ['<path d="M7 17 17 7"/>', '<path d="M8 7h9v9"/>'],
  'arrow-left': ['<path d="M19 12H5"/>', '<path d="m11 18-6-6 6-6"/>'],
  check: ['<path d="m5 12 5 5 9-10"/>'],
  'chevron-down': ['<path d="m6 9 6 6 6-6"/>'],
  file: [
    '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/>',
    '<path d="M14 3v5h5"/>',
    '<path d="M9 13h6M9 17h6"/>',
  ],
  github: [
    '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  ],
  info: ['<circle cx="12" cy="12" r="9"/>', '<path d="M12 16v-4M12 8h.01"/>'],
  linkedin: [
    '<rect x="3" y="3" width="18" height="18" rx="2"/>',
    '<path d="M8 10v7M8 7v.01M12 17v-7M12 13a3 3 0 0 1 6 0v4"/>',
  ],
  lock: [
    '<rect x="4" y="11" width="16" height="10" rx="2"/>',
    '<path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  ],
  mail: ['<rect x="3" y="5" width="18" height="14" rx="2"/>', '<path d="m3 7 9 6 9-6"/>'],
  monitor: ['<rect x="3" y="4" width="18" height="12" rx="2"/>', '<path d="M8 20h8M12 16v4"/>'],
  moon: ['<path d="M20.5 13.4A8.5 8.5 0 1 1 10.6 3.5a6.6 6.6 0 0 0 9.9 9.9z"/>'],
  palette: [
    '<path d="M12 3a9 9 0 1 0 0 18c.9 0 1.5-.7 1.5-1.5 0-.4-.2-.8-.4-1.1a1.6 1.6 0 0 1 1.2-2.6H16a5 5 0 0 0 5-5C21 6.4 17 3 12 3z"/>',
    '<circle cx="7.5" cy="11" r="1"/>',
    '<circle cx="10.5" cy="7" r="1"/>',
    '<circle cx="15.5" cy="7.5" r="1"/>',
  ],
  sun: [
    '<circle cx="12" cy="12" r="4"/>',
    '<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  ],
  users: [
    '<circle cx="9" cy="8" r="3.5"/>',
    '<path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.5a6.5 6.5 0 0 1 3 5.5"/>',
  ],
} as const satisfies Record<string, readonly string[]>;

export type IconName = keyof typeof icons;
