/** Whether a navigation link points at the current page or a page beneath it. Fragment links never do. */
export function isCurrentPath(pathname: string, href: string): boolean {
  if (!href.startsWith('/')) return false;
  const normalize = (path: string) => path.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  const current = normalize(pathname);
  const target = normalize(href);
  return target === '/' ? current === '/' : current === target || current.startsWith(`${target}/`);
}
