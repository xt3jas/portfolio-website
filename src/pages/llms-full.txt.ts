import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '@/data/site';
import { formatFullDate } from '@/utils/readingTime';

/**
 * Convert MDX content into clean, readable plain Markdown for LLM ingestion:
 * drops import statements, collapses <Diagram> SVGs into concise captions,
 * and unwraps <Callout> blocks while preserving prose, headings, and code fences.
 */
function mdxToReadableMarkdown(raw: string): string {
  return raw
    .replace(/^import\s+.*$/gm, '')
    .replace(
      /<Diagram[\s\S]*?title="([^"]+)"[\s\S]*?(?:caption="([^"]+)")?[\s\S]*?<\/Diagram>/g,
      (_match, title: string, caption?: string) =>
        caption ? `> [Diagram: ${title}] ${caption}` : `> [Diagram: ${title}]`,
    )
    .replace(/<Callout[^>]*>([\s\S]*?)<\/Callout>/g, (_match, inner: string) => {
      const cleaned = inner
        .trim()
        .split('\n')
        .map((line) => `> ${line.trim()}`)
        .join('\n');
      return cleaned;
    })
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site?.toString() ?? SITE.url).replace(/\/$/, '');

  const projects = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
  const writing = (await getCollection('writing', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf(),
  );
  const books = await getCollection('bookshelf');

  const sections: string[] = [
    `# ${SITE.name} — Complete Site Context`,
    '',
    `> ${SITE.description}`,
    '',
    `- URL: ${baseUrl}`,
    `- Location: ${SITE.location}`,
    `- GitHub: ${SITE.links.github}`,
    `- LinkedIn: ${SITE.links.linkedin}`,
    `- Email: ${SITE.email}`,
    `- Resume: ${baseUrl}${SITE.resumePath}`,
    `- GPG Key: ${baseUrl}/gpg`,
    '',
    '---',
    '',
    '## Experience',
    '',
    ...SITE.experience.map(
      (item) => `- **${item.org}** — ${item.role} (${item.period})\n  ${item.summary}`,
    ),
    '',
    '---',
    '',
    '## Projects',
    '',
  ];

  for (const project of projects) {
    sections.push(`### ${project.data.title} (${project.data.year})`);
    sections.push(`- Category: ${project.data.category}`);
    sections.push(`- Stack: ${project.data.stack.join(', ')}`);
    if (project.data.hasWriteup) {
      sections.push(`- URL: ${baseUrl}/projects/${project.id}`);
    }
    if (project.data.repoUrl) sections.push(`- Source: ${project.data.repoUrl}`);
    if (project.data.liveUrl) sections.push(`- Live: ${project.data.liveUrl}`);
    sections.push('');
    sections.push(project.data.tagline);
    if (project.body?.trim()) {
      sections.push('');
      sections.push(mdxToReadableMarkdown(project.body));
    }
    sections.push('');
  }

  sections.push('---', '', '## Writing', '');

  for (const post of writing) {
    sections.push(`### ${post.data.title}`);
    sections.push(`- URL: ${baseUrl}/writing/${post.id}`);
    sections.push(`- Published: ${formatFullDate(post.data.publishedAt)}`);
    if (post.data.updatedAt) {
      sections.push(`- Updated: ${formatFullDate(post.data.updatedAt)}`);
    }
    sections.push(`- Tags: ${post.data.tags.join(', ')}`);
    sections.push('');
    sections.push(post.data.description);
    if (post.body?.trim()) {
      sections.push('');
      sections.push(mdxToReadableMarkdown(post.body));
    }
    sections.push('');
  }

  sections.push('---', '', '## Bookshelf', '');

  for (const book of books) {
    const statusLabel = book.data.status === 'reading' ? 'Currently Reading' : 'Read';
    const recLabel = book.data.recommended ? ' · Recommended' : '';
    const yearLabel = book.data.yearRead ? ` · ${book.data.yearRead}` : '';
    sections.push(
      `- **${book.data.title}** by ${book.data.author} (${statusLabel} · ${book.data.category}${recLabel}${yearLabel}): ${book.data.review}`,
    );
  }

  sections.push('');

  return new Response(sections.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
