import { getCollection } from 'astro:content';
import { SITE_ENV } from 'astro:env/server';
import { isPublished, sortProjects } from './projects';

/** Projects included in this build, in display order. */
export async function getPublishedProjects() {
  return sortProjects(await getCollection('projects', ({ data }) => isPublished(data, SITE_ENV)));
}
