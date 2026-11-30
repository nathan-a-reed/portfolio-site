import { describe, expect, it } from 'vitest';
import { isPublished, matchesFilter, sortProjects, usedAreas } from './projects';

const project = (id: string, featured: boolean, order: number) => ({
  id,
  data: { featured, order },
});

describe('sortProjects', () => {
  it('puts featured projects first, then sorts by order and id', () => {
    const sorted = sortProjects([
      project('c', false, 1),
      project('b', true, 2),
      project('a', true, 2),
      project('d', true, 1),
    ]);
    expect(sorted.map(({ id }) => id)).toEqual(['d', 'a', 'b', 'c']);
  });
});

describe('usedAreas', () => {
  it('lists each area once in declaration order', () => {
    const areas = usedAreas([{ data: { areas: ['cloud', 'ai'] } }, { data: { areas: ['ai'] } }]);
    expect(areas).toEqual(['ai', 'cloud']);
  });
});

describe('matchesFilter', () => {
  const project = { kind: 'work', areas: ['ai', 'cloud'] } as const;

  it('matches everything for all', () => {
    expect(matchesFilter(project, 'all')).toBe(true);
  });

  it('matches by kind', () => {
    expect(matchesFilter(project, 'work')).toBe(true);
    expect(matchesFilter(project, 'personal')).toBe(false);
  });

  it('matches by area', () => {
    expect(matchesFilter(project, 'cloud')).toBe(true);
    expect(matchesFilter(project, 'hardware')).toBe(false);
  });
});

describe('isPublished', () => {
  it('leaves planned projects out of prod', () => {
    expect(isPublished({ status: 'planning' }, 'prod')).toBe(false);
  });

  it('keeps started and finished projects in prod', () => {
    expect(isPublished({ status: 'in-progress' }, 'prod')).toBe(true);
    expect(isPublished({ status: 'live' }, 'prod')).toBe(true);
    expect(isPublished({ status: 'complete' }, 'prod')).toBe(true);
  });

  it('keeps work projects without a status in prod', () => {
    expect(isPublished({}, 'prod')).toBe(true);
  });

  it('includes planned projects outside prod', () => {
    expect(isPublished({ status: 'planning' }, 'test')).toBe(true);
    expect(isPublished({ status: 'planning' }, 'development')).toBe(true);
  });
});
