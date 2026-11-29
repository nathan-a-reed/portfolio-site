export interface NavigationItem {
  label: string;
  href: string;
}

export const primaryNavigation: readonly NavigationItem[] = [
  { label: 'Work', href: '/work' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '#contact' },
];

export const sourceRepository = 'https://github.com/nathan-a-reed/portfolio-site';
