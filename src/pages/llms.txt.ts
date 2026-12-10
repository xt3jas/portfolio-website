import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '@/data/site';
import { formatFullDate } from '@/utils/readingTime';

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site?.toString() ?? SITE.url).replace(/\/$/, '');

  const projects = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
  const writing = (await getCollection('writing', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf(),
  );
  const books = await getCollection('bookshelf');

  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `- Website: ${baseUrl}`,
    `- GitHub: ${SITE.links.github}`,
    `- LinkedIn: ${SITE.links.linkedin}`,
    `- Email: ${SITE.email}`,
    `- Full Context Export: ${baseUrl}/llms-full.txt`,
    '',
    '## Experience',
    '',
    ...SITE.experience.map(
      (item) => `- **${item.org}** — ${item.role} (${item.period}): ${item.summary}`,
    ),
    '',
    '## Projects',
    '',
    ...projects.map((p) => {
      const url = p.data.hasWriteup
        ? `${baseUrl}/projects/${p.id}`
        : (p.data.repoUrl ?? p.data.liveUrl ?? `${baseUrl}/projects`);
      return `- [${p.data.title}](${url}): ${p.data.tagline} (${p.data.stack.join(', ')})`;
    }),
    '',
    '## Writing',
    '',
    ...writing.map(
      (post) =>
        `- [${post.data.title}](${baseUrl}/writing/${post.id}) (${formatFullDate(post.data.publishedAt)}): ${post.data.description}`,
    ),
    '',
    '## Bookshelf',
    '',
    `- [Annotated Bookshelf](${baseUrl}/bookshelf): ${books.length} books across systems, history, urbanism, and economics.`,
    '',
    '## Optional',
    '',
    `- [Complete Markdown Context](${baseUrl}/llms-full.txt): Full concatenated essays, project breakdowns, and bookshelf notes.`,
    `- [Resume PDF](${baseUrl}${SITE.resumePath})`,
    `- [GPG Public Key](${baseUrl}/gpg) ([raw .asc](${baseUrl}${SITE.gpg.keyPath}))`,
    `- [RSS Feed](${baseUrl}/rss.xml)`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
