import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const caseStudies = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/case-studies' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    // "pattern" = anonymized professional work, "personal" = named personal project
    kind: z.enum(['pattern', 'personal']),
    order: z.number().default(100),
    stack: z.array(z.string()).default([]),
    // Small label/value pairs shown in the sidebar, e.g. Role: Architect
    facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    // Optional flow diagram, drawn by src/components/Diagram.astro
    diagram: z
      .object({
        caption: z.string(),
        nodes: z.array(
          z.object({
            id: z.string(),
            label: z.string(),
            sub: z.string().optional(),
            col: z.number(),
            row: z.number(),
            tone: z.enum(['accent', 'muted']).optional(),
          }),
        ),
        edges: z.array(
          z.object({
            from: z.string(),
            to: z.string(),
            label: z.string().optional(),
            dashed: z.boolean().optional(),
            plain: z.boolean().optional(),
          }),
        ),
      })
      .optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { 'case-studies': caseStudies };
