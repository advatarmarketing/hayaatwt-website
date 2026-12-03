/**
 * RUN THE SITE ON YOUR OWN COMPUTER.        npm run dev
 *
 * Builds the site, then serves it at  http://localhost:4321
 * Leave it running. Whenever you save content.js (or any file in src/ or
 * public/), it rebuilds and the page open in your browser refreshes itself.
 * Stop it with Ctrl + C.
 *
 * This is for looking at the site while you work on it — it is not how the
 * site runs online. Online, Vercel serves the built files directly.
 */

import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import { watch } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = path.join(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 4321;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.woff2': 'font/woff2',
};

/* Build by running the build script fresh each time, so every change to any
   file is picked up (Node would otherwise remember the old version). */
function build() {
  const result = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs')], { stdio: 'inherit' });
  return result.status === 0;
}

/* ---- Live reload: the open page listens here, and reloads when told ---- */
const listeners = new Set();
const RELOAD_SNIPPET = `<script>(function(){var s=new EventSource('/__reload');s.onmessage=function(){location.reload()};})();</script>`;

/* ---- Serve dist/ ---------------------------------------------------------
   /about  →  dist/about/index.html     (the same clean addresses as Vercel)
   anything else missing  →  dist/404.html */
async function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]).replace(/\/+$/, '') || '/';
  const candidates = [
    path.join(DIST, clean),
    path.join(DIST, clean, 'index.html'),
    path.join(DIST, `${clean}.html`),
  ];
  for (const file of candidates) {
    if (!file.startsWith(DIST)) continue;   // never serve anything outside dist/
    try { if ((await stat(file)).isFile()) return file; } catch { /* try the next */ }
  }
  return null;
}

const server = createServer(async (req, res) => {
  if (req.url === '/__reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.write('retry: 1000\n\n');
    listeners.add(res);
    req.on('close', () => listeners.delete(res));
    return;
  }
  const file = await resolve(req.url);
  const status = file ? 200 : 404;
  const target = file ?? path.join(DIST, '404.html');
  try {
    let body = await readFile(target);
    const type = TYPES[path.extname(target)] ?? 'application/octet-stream';
    if (type.startsWith('text/html')) body = Buffer.from(String(body).replace('</body>', `${RELOAD_SNIPPET}</body>`));
    /* Squeeze text files the way Vercel does online, so speed tests run
       here give the same answer as the real site. */
    const squeeze = /^(text\/|application\/(javascript|json|manifest)|image\/svg)/.test(type) &&
      /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
    if (squeeze) body = gzipSync(body);
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', ...(squeeze ? { 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' } : {}) });
    res.end(body);
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('The site has not been built. Check the terminal for an error.');
  }
});

/* ---- Watch for changes -------------------------------------------------- */
let timer = null;
const rebuild = (file) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    console.log(`\n↻ ${file ? path.relative(ROOT, file) : 'change'} — rebuilding`);
    if (build()) listeners.forEach((res) => res.write('data: reload\n\n'));
  }, 120);
};
watch(path.join(ROOT, 'content.js'), () => rebuild(path.join(ROOT, 'content.js')));
['src', 'public'].forEach((dir) => {
  watch(path.join(ROOT, dir), { recursive: true }, (_, name) => {
    if (name && !name.endsWith('.DS_Store')) rebuild(path.join(ROOT, dir, name));
  });
});

/* Already running in another window? Say so, rather than a scary error. */
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.log(`\n  The site is already running at  http://localhost:${PORT}  — just open that in your browser.`);
    console.log('  (If you meant to start a second copy, close the other one first.)\n');
    process.exit(0);
  }
  throw error;
});

build();
server.listen(PORT, () => {
  console.log(`\n  Hayaat Welfare Trust is running at  http://localhost:${PORT}`);
  console.log('  Leave this window open. Save a file and the page refreshes. Ctrl + C to stop.\n');
});
