import { describe, expect, it } from 'vitest';
import { sortProjects, usedAreas } from './projects';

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
