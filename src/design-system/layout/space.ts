/** Space token names, from `--space-3xs` to `--space-4xl`, used by layout component props. */
export const spaceScale = [
  'none',
  '3xs',
  '2xs',
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
  '4xl',
] as const;

export type Space = (typeof spaceScale)[number];
