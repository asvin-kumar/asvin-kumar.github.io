import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tag = z.enum(['graphics', 'imaging', 'notes', 'projects']);

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    // Public: shown on the page and used for the filter buttons.
    tags: z.array(tag).default([]),
    // Private: read at build time to build curated lists; "featured" puts it on the home page.
    // Never written into the page.
    lists: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const papers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/papers' }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()),
    venue: z.string(),
    year: z.number(),
    links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
    tags: z.array(tag).default([]),
    // Private, like posts: [featured] puts it on the home page.
    lists: z.array(z.string()).default([]),
    // While true: no page, not searchable, shown only as "Under review".
    underReview: z.boolean().default(false),
  }),
});

export const collections = { posts, papers };
