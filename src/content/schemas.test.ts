import { describe, expect, it } from 'vitest';
import { experienceSchema, projectSchema } from './schemas';

const baseProject = {
  title: 'Example',
  summary: 'An example project.',
  areas: ['ai'],
  stack: ['TypeScript'],
};

describe('projectSchema', () => {
  it('accepts a personal project with a repository', () => {
    const result = projectSchema.safeParse({
      ...baseProject,
      kind: 'personal',
      status: 'live',
      repo: 'https://github.com/example/example',
    });
    expect(result.success).toBe(true);
  });

  it('rejects public links on a work project', () => {
    const result = projectSchema.safeParse({
      ...baseProject,
      kind: 'work',
      employer: 'Example Co',
      role: 'Engineer',
      repo: 'https://github.com/example/private',
    });
    expect(result.success).toBe(false);
  });

  it('requires a status on personal projects', () => {
    const result = projectSchema.safeParse({ ...baseProject, kind: 'personal' });
    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toContain('status');
  });

  it('rejects an unknown area', () => {
    const result = projectSchema.safeParse({
      ...baseProject,
      areas: ['blockchain'],
      kind: 'personal',
      status: 'live',
    });
    expect(result.success).toBe(false);
  });
});

describe('experienceSchema', () => {
  const role = { role: 'Engineer', employer: 'Example Co', start: '2024-02' };

  it('accepts an open-ended role', () => {
    expect(experienceSchema.safeParse({ ...role, end: 'present' }).success).toBe(true);
  });

  it('rejects an end before the start', () => {
    const result = experienceSchema.safeParse({ ...role, end: '2023-01' });
    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual(['end']);
  });

  it('rejects dates that are not YYYY-MM', () => {
    expect(experienceSchema.safeParse({ ...role, end: 'Feb 2025' }).success).toBe(false);
  });
});
