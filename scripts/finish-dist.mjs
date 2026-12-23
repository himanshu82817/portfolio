/**
 * Runs after every build, on the prerendered output.
 *
 *   1. Removes the pages written for /about, /experience and /contact. Those paths
 *      are redirects to sections of the home page, and prerendering writes each one
 *      out as a second copy of the home page. A redirect should not be a page.
 *   2. Writes sitemap.xml from the pages that are actually there, so the sitemap
 *      can never list a page that was not built or miss one that was — a newly
 *      published case study or post is in it without anyone editing a file.
 *
 * The origin comes from src/app/core/site.config.ts, the one place it is defined
 * for the app.
 *
 * Run from the repo root:  node scripts/finish-dist.mjs [dist directory]
 */
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = process.argv[2]
  ? join(process.cwd(), process.argv[2])
  : join(ROOT, 'dist', 'portfolio', 'browser');

/** Paths the router redirects to a section of the home page (see app.routes.ts). */
const REDIRECTS = ['about', 'experience', 'contact'];

function fail(message) {
  console.error(`finish-dist: ${message}`);
  process.exit(1);
}

if (!existsSync(join(DIST_DIR, 'index.html'))) fail(`no build found in ${DIST_DIR}`);

const config = readFileSync(join(ROOT, 'src', 'app', 'core', 'site.config.ts'), 'utf8');
const origin = /siteUrl:\s*'(https:\/\/[^']+)'/.exec(config)?.[1];
if (!origin) fail('could not read siteUrl from site.config.ts');

for (const path of REDIRECTS) {
  rmSync(join(DIST_DIR, path), { recursive: true, force: true });
}

/** Every directory that holds an index.html, as a URL path: "/", "/projects", … */
function pages(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) found.push(...pages(full));
    else if (name === 'index.html') {
      const path = relative(DIST_DIR, dir).split(sep).join('/');
      found.push(path ? `/${path}` : '/');
    }
  }
  return found;
}

const urls = pages(DIST_DIR).sort((a, b) => a.length - b.length || a.localeCompare(b));

// A page that tells crawlers not to index it does not belong in a sitemap.
const indexable = urls.filter(path => {
  const html = readFileSync(join(DIST_DIR, path, 'index.html'), 'utf8');
  return !/<meta name="robots" content="[^"]*noindex/.test(html);
});

const today = new Date().toISOString().slice(0, 10);
const entries = indexable
  .map(path => `  <url>\n    <loc>${origin}${path}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
  .join('\n');

writeFileSync(
  join(DIST_DIR, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`
);

console.log(`finish-dist: ${indexable.length} pages in sitemap.xml`);
for (const path of indexable) console.log(`  ${path}`);
