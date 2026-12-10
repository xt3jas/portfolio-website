import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { stripMdxToPlainText } from '@/utils/readingTime';

export interface SearchDocument {
  id: string;
  group: 'Writing' | 'Projects' | 'Bookshelf' | 'Pages';
  title: string;
  subtitle: string;
  body: string;
  href: string;
  external?: boolean;
}

export const GET: APIRoute = async () => {
  const writing = (await getCollection('writing', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf(),
  );
  const projects = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
  const books = await getCollection('bookshelf');

  const docs: SearchDocument[] = [
    ...writing.map((post): SearchDocument => ({
      id: `writing:${post.id}`,
      group: 'Writing',
      title: post.data.title,
      subtitle: post.data.description,
      body: `${post.data.tags.join(' ')} ${stripMdxToPlainText(post.body ?? '').slice(0, 1200)}`,
      href: `/writing/${post.id}`,
    })),
    ...projects.map((project): SearchDocument => {
      const href = project.data.hasWriteup
        ? `/projects/${project.id}`
        : (project.data.repoUrl ?? project.data.liveUrl ?? '/projects');
      return {
        id: `project:${project.id}`,
        group: 'Projects',
        title: project.data.title,
        subtitle: project.data.tagline,
        body: `${project.data.category} ${project.data.stack.join(' ')} ${stripMdxToPlainText(project.body ?? '').slice(0, 800)}`,
        href,
        external: href.startsWith('http'),
      };
    }),
    ...books.map((book): SearchDocument => ({
      id: `book:${book.id}`,
      group: 'Bookshelf',
      title: book.data.title,
      subtitle: `${book.data.author} · ${book.data.category}`,
      body: `${book.data.status} ${book.data.recommended ? 'recommended' : ''} ${book.data.review}`,
      href: '/bookshelf',
    })),
    {
      id: 'page:home',
      group: 'Pages',
      title: 'Home',
      subtitle: 'Bio, experience, selected work, writing, and bookshelf peek',
      body: 'home index resume rumik lawmentum acm vit',
      href: '/',
    },
    {
      id: 'page:writing',
      group: 'Pages',
      title: 'Writing',
      subtitle: 'Architectural essays, systems notes, and general writing',
      body: 'blog essays articles diagrams notes',
      href: '/writing',
    },
    {
      id: 'page:projects',
      group: 'Pages',
      title: 'Projects',
      subtitle: 'Software, systems, AI infrastructure, and hardware builds',
      body: 'work portfolio software hardware electronics',
      href: '/projects',
    },
    {
      id: 'page:bookshelf',
      group: 'Pages',
      title: 'Bookshelf',
      subtitle: 'Currently reading and recommended books with brief notes',
      body: 'reading books reviews history urbanism economics',
      href: '/bookshelf',
    },
    {
      id: 'page:gpg',
      group: 'Pages',
      title: 'GPG Public Key',
      subtitle: 'OpenPGP fingerprint, import command, and raw .asc download',
      body: 'pgp gpg key security verify signed commits',
      href: '/gpg',
    },
    {
      id: 'page:llms',
      group: 'Pages',
      title: 'llms.txt',
      subtitle: 'Machine-readable Markdown directory for AI assistants',
      body: 'llm ai context markdown index',
      href: '/llms.txt',
    },
    {
      id: 'page:llms-full',
      group: 'Pages',
      title: 'llms-full.txt',
      subtitle: 'Complete concatenated Markdown export of the entire site',
      body: 'llm ai full context export markdown',
      href: '/llms-full.txt',
    },
    {
      id: 'page:rss',
      group: 'Pages',
      title: 'RSS Feed',
      subtitle: 'Subscribe to new writing via RSS 2.0',
      body: 'rss xml feed syndication subscribe',
      href: '/rss.xml',
    },
  ];

  return new Response(JSON.stringify(docs), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
