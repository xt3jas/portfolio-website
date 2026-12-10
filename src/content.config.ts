import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';

export const WRITING_TAGS = [
  'Systems & AI',
  'Hardware',
  'History',
  'Urbanism',
  'Economics',
  'Notes',
] as const;

export const PROJECT_CATEGORIES = [
  'Software & Systems',
  'Hardware & Electronics',
] as const;

export const BOOK_CATEGORIES = [
  'Systems & Tech',
  'History',
  'Urbanism',
  'Economics',
  'Other',
] as const;

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    tags: z.array(z.enum(WRITING_TAGS)).min(1),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string().min(1),
    tagline: z.string().min(1),
    category: z.enum(PROJECT_CATEGORIES),
    stack: z.array(z.string()).min(1),
    year: z.string().min(4),
    repoUrl: z.string().url().optional(),
    liveUrl: z.string().url().optional(),
    featured: z.boolean().default(false),
    order: z.number().int().default(100),
    hasWriteup: z.boolean().default(true),
  }),
});

const bookshelf = defineCollection({
  loader: file('src/content/bookshelf.yaml'),
  schema: z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    author: z.string().min(1),
    status: z.enum(['reading', 'read']),
    recommended: z.boolean().default(false),
    category: z.enum(BOOK_CATEGORIES),
    review: z.string().min(1),
    yearRead: z.number().int().optional(),
  }),
});

export const collections = {
  writing,
  projects,
  bookshelf,
};
