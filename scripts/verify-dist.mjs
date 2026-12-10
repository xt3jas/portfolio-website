import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

const REQUIRED_FILES = [
  'index.html',
  'writing/index.html',
  'projects/index.html',
  'bookshelf/index.html',
  'gpg/index.html',
  'gpg.asc',
  'llms.txt',
  'llms-full.txt',
  'rss.xml',
  'search-index.json',
  'sitemap-index.xml',
  'robots.txt',
  '404.html',
];

// Assets intentionally supplied by the owner before final deploy
const OPTIONAL_USER_ASSETS = new Set(['/resume.pdf']);

const failures = [];
const notices = [];

function assertFileExists(relPath) {
  const full = path.join(DIST_DIR, relPath);
  if (!fs.existsSync(full)) {
    failures.push(`Missing required build output: dist/${relPath}`);
    return null;
  }
  const content = fs.readFileSync(full, 'utf-8');
  if (!content.trim()) {
    failures.push(`Empty build output: dist/${relPath}`);
    return null;
  }
  return content;
}

function collectHtmlFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectHtmlFiles(full));
    } else if (entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function internalTargetExists(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean || clean === '/') {
    return fs.existsSync(path.join(DIST_DIR, 'index.html'));
  }
  const normalized = clean.replace(/^\/+/, '').replace(/\/+$/, '');
  const exactFile = path.join(DIST_DIR, normalized);
  const indexHtml = path.join(DIST_DIR, normalized, 'index.html');
  const htmlFile = path.join(DIST_DIR, `${normalized}.html`);
  return fs.existsSync(exactFile) || fs.existsSync(indexHtml) || fs.existsSync(htmlFile);
}

// 1. Required files
const contents = {};
for (const file of REQUIRED_FILES) {
  contents[file] = assertFileExists(file);
}

// 2. Validate search-index.json
if (contents['search-index.json']) {
  try {
    const parsed = JSON.parse(contents['search-index.json']);
    if (!Array.isArray(parsed) || parsed.length < 10) {
      failures.push(`dist/search-index.json expected >= 10 entries, got ${parsed?.length ?? 0}`);
    } else {
      for (const item of parsed) {
        if (!item.id || !item.group || !item.title || !item.href) {
          failures.push(`Invalid search-index.json entry: ${JSON.stringify(item)}`);
        }
      }
    }
  } catch (err) {
    failures.push(`Invalid JSON in dist/search-index.json: ${err.message}`);
  }
}

// 3. Validate rss.xml
if (contents['rss.xml']) {
  const rss = contents['rss.xml'];
  if (!rss.includes('<rss') || !rss.includes('<channel>') || !rss.includes('<item>')) {
    failures.push('dist/rss.xml is missing expected <rss>/<channel>/<item> structure');
  }
}

// 4. Validate llms.txt & llms-full.txt
if (contents['llms.txt']) {
  if (!contents['llms.txt'].includes('## Projects') || !contents['llms.txt'].includes('## Writing')) {
    failures.push('dist/llms.txt is missing expected ## Projects or ## Writing sections');
  }
}

if (contents['llms-full.txt']) {
  if (/<svg[\s>]/i.test(contents['llms-full.txt'])) {
    failures.push('dist/llms-full.txt contains raw <svg> markup');
  }
  if (/^import\s+/m.test(contents['llms-full.txt'])) {
    failures.push('dist/llms-full.txt contains raw MDX import statements');
  }
}

// 5. Internal link integrity check across all built HTML pages
const htmlFiles = collectHtmlFiles(DIST_DIR);
const hrefRegex = /href="(\/[^"]*)"/g;
let checkedLinks = 0;

for (const file of htmlFiles) {
  const rel = path.relative(DIST_DIR, file);
  const html = fs.readFileSync(file, 'utf-8');
  let match;
  while ((match = hrefRegex.exec(html)) !== null) {
    const href = match[1];
    if (href.startsWith('//')) continue;
    checkedLinks += 1;
    if (!internalTargetExists(href)) {
      if (OPTIONAL_USER_ASSETS.has(href)) {
        notices.push(`Optional user asset not yet present: public${href}`);
      } else {
        failures.push(`Broken internal link "${href}" in dist/${rel}`);
      }
    }
  }
}

if (notices.length > 0) {
  const uniqueNotices = Array.from(new Set(notices));
  for (const n of uniqueNotices) {
    console.log(`[verify-dist] NOTE: ${n}`);
  }
}

if (failures.length > 0) {
  console.error('\n[verify-dist] FAILED:');
  for (const f of failures) {
    console.error(`  - ${f}`);
  }
  process.exit(1);
}

console.log(
  `[verify-dist] OK — verified ${REQUIRED_FILES.length} required artifacts, ${htmlFiles.length} HTML pages, and ${checkedLinks} internal links.`,
);
