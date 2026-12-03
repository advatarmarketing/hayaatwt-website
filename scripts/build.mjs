/**
 * BUILD THE WEBSITE.        npm run build
 *
 * Reads content.js, turns every page into a finished HTML file, and puts the
 * whole site in the dist/ folder, ready to be put online. Vercel runs this
 * itself every time the site is published, so you only run it by hand to
 * check something. (`npm run dev` runs it for you on every save.)
 *
 * WHY THERE IS A BUILD AT ALL (the Taiba site doesn't have one): when an
 * appeal is shared on WhatsApp or Facebook, the preview card — the photo,
 * the title — is read straight out of the page's HTML, without running any
 * JavaScript. A page that's put together in the browser shows the same
 * generic preview for every appeal. Building real pages gives every appeal
 * its own preview, and it's also what Google reads best.
 */

import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.join(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'dist');

/* ---- 1. Read the content ---------------------------------------------- */
let content;
try {
  // The ?t= makes sure a fresh copy is read every time (it matters in dev).
  ({ default: content } = await import(`${pathToFileURL(path.join(ROOT, 'content.js')).href}?t=${Date.now()}`));
} catch (error) {
  console.error('\n✖ content.js has a mistake in it, so the site could not be built.\n');
  console.error(`  ${error.message}\n`);
  console.error('  Usually a missing comma, quote mark or bracket on or just before the line named above.\n');
  process.exit(1);
}

const { layout } = await import('../src/layout.mjs');

/* ---- 2. The pages ------------------------------------------------------
   Each entry is a file in src/pages that returns one page (or a list of
   pages, for things like one page per appeal). */
const PAGES = [
  'home',
  'appeals',        // /appeals and /appeals/<each appeal>
  'zakat',
  'donate',
  'get-involved',
  'about',
  'news',           // /news and /news/<each article>
  'contact',
  'foundations',    // the style guide (hidden from Google)
];

/* ---- 3. Fresh dist/, with everything in public/ copied in -------------- */
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(path.join(ROOT, 'public'), OUT, { recursive: true });

/* A short fingerprint of the CSS and JS, added to their links as ?v=..., so
   a returning visitor's browser fetches the new version after any change
   instead of using a stale copy. */
const stamp = async (file) =>
  createHash('sha1').update(await readFile(path.join(ROOT, 'public', file))).digest('hex').slice(0, 8);
/* THE STYLESHEET. The three files in public/css are written separately so
   they're easy to find your way around, but a visitor's browser gets them
   as ONE file, with the notes and spare spaces taken out: one download
   instead of three, before anything can be drawn. */
const CSS_FILES = ['styles.css', 'sections.css', 'pages.css'];
const css = (await Promise.all(CSS_FILES.map((f) => readFile(path.join(ROOT, 'public/css', f), 'utf8'))))
  .join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '')        // notes
  .replace(/\s+/g, ' ')                     // runs of spaces and new lines
  .replace(/\s*([{};])\s*/g, '$1')          // spaces around { } ;
  .trim();
await writeFile(path.join(OUT, 'css/site.css'), css, 'utf8');

const assets = {
  css: createHash('sha1').update(css).digest('hex').slice(0, 8),
  js: await stamp('js/site.js'),
};

/* ---- 4. Write each page ------------------------------------------------ */
const written = [];

async function writePage(page) {
  const html = layout(content, page, assets);
  // /about → dist/about/index.html, so the address needs no ".html"
  const file = page.path === '/404'
    ? path.join(OUT, '404.html')
    : path.join(OUT, page.path, 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html, 'utf8');
  written.push(page);
}

for (const name of [...PAGES, 'not-found']) {
  const { default: render } = await import(`../src/pages/${name}.mjs`);
  const result = await render(content);
  for (const page of [].concat(result)) await writePage(page);
}

/* ---- 5. The files search engines and phones look for ------------------- */
const origin = typeof content.site.url === 'string' ? content.site.url.replace(/\/$/, '') : '';

await writeFile(path.join(OUT, 'robots.txt'),
  `User-agent: *\nAllow: /\n${origin ? `\nSitemap: ${origin}/sitemap.xml\n` : ''}`);

if (origin) {
  const urls = written.filter((p) => !p.noindex && p.path !== '/404')
    .map((p) => `  <url><loc>${origin}${p.path === '/' ? '/' : p.path}</loc></url>`).join('\n');
  await writeFile(path.join(OUT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}

await writeFile(path.join(OUT, 'site.webmanifest'), JSON.stringify({
  name: content.site.name,
  short_name: content.site.shortName,
  start_url: '/',
  display: 'standalone',
  background_color: '#F8F4EA',
  theme_color: '#14400D',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
}, null, 2));

/* ---- 6. Report --------------------------------------------------------- */
const { countTodos } = await import('./checklist.mjs');
const todos = countTodos(content);
console.log(`✓ Built ${written.length} pages into dist/` +
  (todos ? `  ·  ${todos} items still to supply (npm run checklist)` : ''));
