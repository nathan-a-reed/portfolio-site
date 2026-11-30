import { projectAreas, type Project } from '../content/schemas';

/** The deployment a build is for, as set by `SITE_ENV`. */
export type SiteEnvironment = 'development' | 'test' | 'prod';

export const areaLabels: Record<(typeof projectAreas)[number], string> = {
  ai: 'AI and RAG',
  cloud: 'Cloud and infrastructure',
  security: 'Identity and security',
  data: 'Data',
  hardware: 'Hardware and networking',
};

export const kindLabels: Record<Project['kind'], string> = {
  work: 'Professional',
  personal: 'Personal',
};

interface Sortable {
  id: string;
  data: Pick<Project, 'order' | 'featured'>;
}

/** Featured projects first, then by `order`, then by id so the result is stable. */
export function sortProjects<T extends Sortable>(projects: readonly T[]): T[] {
  return [...projects].sort(
    (first, second) =>
      Number(second.data.featured) - Number(first.data.featured) ||
      first.data.order - second.data.order ||
      first.id.localeCompare(second.id),
  );
}

/** Areas that at least one project uses, in the order they are declared. */
export function usedAreas(projects: readonly { data: Pick<Project, 'areas'> }[]) {
  const used = new Set(projects.flatMap((project) => project.data.areas));
  return projectAreas.filter((area) => used.has(area));
}

export type ProjectArea = (typeof projectAreas)[number];

export type ProjectFilter = 'all' | Project['kind'] | ProjectArea;

/** Whether a project matches a work-page filter: everything, a kind, or an area. */
export function matchesFilter(
  project: { kind: Project['kind']; areas: readonly ProjectArea[] },
  filter: ProjectFilter,
): boolean {
  if (filter === 'all') return true;
  if (filter === 'work' || filter === 'personal') return project.kind === filter;
  return project.areas.includes(filter);
}

/**
 * Whether a project appears in a build. Prod leaves out planned projects until
 * they have something to show; other environments include everything.
 */
export function isPublished(
  project: { readonly status?: Project['status'] | undefined },
  environment: SiteEnvironment,
): boolean {
  return environment !== 'prod' || project.status !== 'planning';
}
