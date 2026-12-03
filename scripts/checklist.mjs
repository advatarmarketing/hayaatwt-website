/**
 * WHAT THE CHARITY STILL NEEDS TO SUPPLY.        npm run checklist
 *
 * Goes through content.js and lists:
 *   - every TODO(...) — a fact we don't have yet
 *   - every `confirm` note — something we've written that the charity must check
 *   - every stock photo still standing in for a real one
 *
 * It prints them, and writes the same list to CLIENT-CHECKLIST.md, which you
 * can send to the client as it is. When this list is empty, the site is
 * ready to go live.
 */

import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.join(import.meta.dirname, '..');
const isTodo = (v) => Boolean(v && typeof v === 'object' && 'todo' in v);

/* Walk every value in content.js, remembering where it was found. */
function collect(content) {
  const todos = [];
  const confirms = [];
  const stock = [];
  const walk = (value, trail) => {
    if (isTodo(value)) { todos.push({ where: trail, note: value.todo }); return; }
    if (Array.isArray(value)) { value.forEach((item, i) => walk(item, [...trail, item?.title || item?.name || item?.label || String(i + 1)])); return; }
    if (value && typeof value === 'object') {
      if (typeof value.confirm === 'string') confirms.push({ where: trail, note: value.confirm });
      if (value.stock === true && value.src) stock.push({ where: trail, note: `${value.src} — "${value.alt}"` });
      Object.entries(value).forEach(([key, child]) => { if (key !== 'confirm') walk(child, [...trail, key]); });
    }
  };
  walk(content, []);
  return { todos, confirms, stock };
}

/* A readable "where": appeals › Winter for Refugees › gives */
const where = (trail) => trail.filter((t) => !['image'].includes(t)).join(' › ');

export function countTodos(content) {
  const { todos, confirms } = collect(content);
  return todos.length + confirms.length;
}

/* Run directly: print and write the checklist. */
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { default: content } = await import(`${pathToFileURL(path.join(ROOT, 'content.js')).href}?t=${Date.now()}`);
  const { todos, confirms, stock } = collect(content);

  // Group the TODOs by their top-level section (site, contact, appeals ...).
  const groups = new Map();
  todos.forEach((t) => {
    const key = t.where[0];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  });

  const lines = [
    `# ${content.site.name} — what we need from you`,
    '',
    'Everything below is either missing from the website or has been written by us and needs your OK.',
    'Nothing on the site has been made up: until an item is supplied, the site shows a "To supply" marker in its place.',
    '',
    `## 1. Information to supply (${todos.length})`,
    '',
  ];
  groups.forEach((items, key) => {
    lines.push(`### ${key[0].toUpperCase()}${key.slice(1)}`, '');
    items.forEach((t) => lines.push(`- [ ] ${t.note}  \n      _(${where(t.where)})_`));
    lines.push('');
  });
  lines.push(`## 2. Please check and confirm (${confirms.length})`, '');
  confirms.forEach((c) => lines.push(`- [ ] ${c.note}  \n      _(${where(c.where)})_`));
  lines.push('', `## 3. Photos to replace (${stock.length} stock placeholders)`, '',
    'These are stock photos, NOT Hayaat beneficiaries. Each needs a real photo from your work (with permission from anyone recognisable).', '');
  stock.forEach((s) => lines.push(`- [ ] ${where(s.where)}: ${s.note}`));
  lines.push('', '## 4. Brand files', '',
    '- [ ] The logo as a large PNG (at least 1000 × 1000 px) or an SVG. We only have a 200 px copy, which is soft on big screens and share previews.',
    '');

  /* Lists that are empty: their sections stay hidden (or show a short
     "nothing yet" note) until real ones are added. */
  const published = content.news.filter((n) => !n.draft);
  const drafts = content.news.filter((n) => n.draft);
  const empty = [
    [content.stories, 'Real stories from families you have helped, with their permission (homepage "Stories")'],
    [content.events, 'Upcoming events (homepage and Get Involved)'],
    [published, 'News articles (News page and homepage)'],
    [content.team, 'Team members: names, roles and photos (About page)'],
  ].filter(([list]) => !list.length);
  if (empty.length || drafts.length) {
    lines.push('## 5. Sections waiting for content', '',
      'These parts of the site are hidden, or show a short "nothing here yet" note, until there is something real to show.', '');
    empty.forEach(([, label]) => lines.push(`- [ ] ${label}`));
    drafts.forEach((d) => lines.push(`- [ ] Replace or delete the example article "${d.title}" (/news/${d.slug}, hidden from visitors)`));
    lines.push('');
  }

  const text = lines.join('\n');
  await writeFile(path.join(ROOT, 'CLIENT-CHECKLIST.md'), text, 'utf8');
  console.log(text);
  console.log(`\n→ Also saved as CLIENT-CHECKLIST.md`);
}
