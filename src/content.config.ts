import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    // Public: shown on the page and used for the filter buttons.
    tags: z.array(z.enum(['graphics', 'imaging', 'notes', 'projects'])).default([]),
    // Private: read at build time to build curated lists (e.g. "featured").
    // Never written into the page.
    lists: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
