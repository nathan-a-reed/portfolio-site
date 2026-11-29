import { z } from 'astro/zod';

export const projectStatuses = ['planning', 'in-progress', 'live', 'complete'] as const;

/** Areas group projects on the work page. Labels are in `src/lib/projects.ts`. */
export const projectAreas = ['ai', 'cloud', 'security', 'data', 'hardware'] as const;

const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use the YYYY-MM format');

const diagramNode = z.object({
  title: z.string(),
  detail: z.string().optional(),
  emphasis: z.enum(['default', 'primary', 'human']).default('default'),
});

/** An architecture figure: rows of nodes, top to bottom, with an optional label on each connector. */
const diagram = z.object({
  caption: z.string(),
  rows: z
    .array(
      z.object({
        nodes: z.array(diagramNode).min(1).max(4),
        connector: z.string().optional(),
      }),
    )
    .min(1),
});

const projectFields = {
  title: z.string().max(80),
  summary: z.string().max(240),
  areas: z.array(z.enum(projectAreas)).min(1),
  stack: z.array(z.string()).min(1).max(8),
  featured: z.boolean().default(false),
  /** Lower numbers sort first. */
  order: z.number().int().default(100),
  /** Displayed as written, such as `2025 – present`. */
  timeline: z.string().optional(),
  diagram: diagram.optional(),
};

const personalProject = z.strictObject({
  ...projectFields,
  kind: z.literal('personal'),
  status: z.enum(projectStatuses),
  role: z.string().optional(),
  repo: z.url().optional(),
  demo: z.url().optional(),
});

/** Work projects have private code, so the schema rejects repository and demo links. */
const workProject = z.strictObject({
  ...projectFields,
  kind: z.literal('work'),
  status: z.enum(projectStatuses).optional(),
  employer: z.string(),
  role: z.string(),
  users: z.string().optional(),
});

export const projectSchema = z.discriminatedUnion('kind', [personalProject, workProject]);

export const experienceSchema = z
  .strictObject({
    role: z.string(),
    employer: z.string(),
    location: z.string().optional(),
    start: yearMonth,
    end: z.union([yearMonth, z.literal('present')]),
    summary: z.string().optional(),
    highlights: z.array(z.string()).default([]),
    /** Whether the role appears in the home page's experience snapshot. */
    showOnHome: z.boolean().default(true),
  })
  .refine(({ start, end }) => end === 'present' || end >= start, {
    error: 'end must not be before start',
    path: ['end'],
  });

export type Project = z.infer<typeof projectSchema>;
export type Experience = z.infer<typeof experienceSchema>;
