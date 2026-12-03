/* ==========================================================================
   Small tools every page is built with.

   You shouldn't need to change anything in here to edit the site's words —
   that's all content.js. This is the machinery: making text safe to put in a
   page, drawing the amber "To supply" markers, building donation links,
   writing picture tags, and the icons.
   ========================================================================== */

/* ---- Safe text ----------------------------------------------------------
   Every piece of text from content.js goes through esc() before it goes into
   a page, so a stray < or & in a sentence can never break the layout. */
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);

/* Allow *italic* in headings from content.js: "Give them *warmth*" puts
   "warmth" in the green italic. That's the only formatting allowed. */
export const rich = (value) => esc(value).replace(/\*([^*]+)\*/g, '<em>$1</em>');

/* ---- TODO values ---------------------------------------------------------
   content.js marks anything the charity hasn't supplied yet with TODO(...).
   These three functions are how a page deals with one. */

/** Is this a TODO(...) still waiting to be filled in? */
export const isTodo = (value) => Boolean(value && typeof value === 'object' && 'todo' in value);

/** The real value, or — for a TODO — its example (or nothing). */
export const real = (value) => (isTodo(value) ? value.example : value);

/** Is there a real, filled-in value here? */
export const has = (value) => !isTodo(value) && value !== '' && value !== null && value !== undefined;

/**
 * Text for the page. A real value comes out as safe text; a TODO comes out
 * as the amber "To supply" marker, with what's needed in its tooltip.
 */
export function show(value, { asExample = true, label = '' } = {}) {
  if (!isTodo(value)) return esc(value);
  if (label) return `<span class="todo" title="${esc(value.todo)}"> ${esc(label)}</span>`;
  const example = asExample && value.example !== undefined && value.example !== '' && !Array.isArray(value.example)
    ? ` <span class="todo-value">${esc(value.example)}</span>`
    : '';
  const words = example || ` ${esc(shortNote(value.todo))}`;
  return `<span class="todo${example ? ' todo--example' : ''}" title="${esc(value.todo)}">${words}</span>`;
}

/* The first few words of a TODO note — enough to say what's missing. */
function shortNote(note) {
  const clean = String(note).replace(/\s*\(.*?\)\s*/g, ' ').trim();
  return clean.length > 42 ? `${clean.slice(0, 40).trim()}…` : clean;
}

/* ---- Numbers ------------------------------------------------------------ */
const NUMBER = new Intl.NumberFormat('en-GB');
export const number = (value) => NUMBER.format(value);
export const money = (amount, symbol = '£') => `${symbol}${NUMBER.format(amount)}`;

/* ---- Links ---------------------------------------------------------------
   The WhatsApp link opens a chat: https://wa.me/447700900123 */
export const whatsappHref = (digits, text = '') =>
  `https://wa.me/${String(digits).replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const telHref = (phone) => `tel:${String(phone).replace(/[^\d+]/g, '')}`;

/**
 * THE DONATION LINK, worked out at build time so every ordinary Donate link
 * in the page works with no JavaScript at all. The same logic runs in the
 * browser for the quick-donate forms (public/js/site.js → donationUrl).
 *
 * Returns null while content.js still has no donation link (a TODO).
 */
export function donateHref(content, { amount = '', frequency = 'once', appeal = '' } = {}) {
  const { donate } = content;
  const appealInfo = content.appeals.find((a) => a.slug === appeal) ?? {};
  const pattern = appealInfo.donateLink || donate.link;
  if (!has(pattern)) return null;
  const values = {
    amount: amount ? String(amount) : '',
    frequency: donate.frequencyValues?.[frequency] ?? frequency,
    appeal: appealInfo.donateCode || appeal || '',
  };
  let url = pattern.replace(/\{(amount|frequency|appeal)\}/g, (_, key) => encodeURIComponent(values[key]));
  try {
    const parsed = new URL(url);
    [...parsed.searchParams.entries()].forEach(([k, v]) => { if (v === '') parsed.searchParams.delete(k); });
    url = parsed.href;
  } catch { /* not a full address — leave it */ }
  return url;
}

/**
 * An <a> Donate link. While there's no donation link in content.js, it points
 * at our own /donate page and, when clicked, says plainly that the link
 * hasn't been set (see site.js), rather than going nowhere.
 */
export function donateLinkAttrs(content, options = {}) {
  const href = donateHref(content, options);
  return href
    ? `href="${esc(href)}"`
    : `href="/donate${options.appeal ? `?appeal=${esc(options.appeal)}` : ''}" data-donate-missing`;
}

/* ---- Pictures -----------------------------------------------------------
   One of ours, "/img/name", has three sizes made by scripts/make-images.py;
   the browser picks the right one for the screen. A full https:// address
   (Cloudinary etc.) is used exactly as given. */
export function img(image, { sizes = '100vw', className = '', eager = false, attrs = '' } = {}) {
  if (!image?.src) return '';
  const src = real(image.src);
  const alt = esc(real(image.alt) ?? '');
  const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  const cls = className ? ` class="${className}"` : '';
  if (/^https?:\/\//.test(src)) {
    return `<img${cls} src="${esc(src)}" alt="${alt}" ${loading} decoding="async" ${attrs}>`;
  }
  const set = [640, 1280, 1920].map((w) => `${src}-${w}.webp ${w}w`).join(', ');
  return `<img${cls} src="${src}-1280.webp" srcset="${set}" sizes="${sizes}" alt="${alt}" ${loading} decoding="async" ${attrs}>`;
}

/* ---- Icons ---------------------------------------------------------------
   Drawn inline (no icon font, no download), stroke-based so they take the
   colour of the text around them. aria-hidden because the words next to
   them always say what they mean. */
const PATHS = {
  arrow:    '<path d="M5 12h14M13 6l6 6-6 6"/>',
  heart:    '<path d="M12 20s-7-4.4-9.2-9A5.2 5.2 0 0 1 12 6.2 5.2 5.2 0 0 1 21.2 11C19 15.6 12 20 12 20Z"/>',
  phone:    '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  mail:     '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  pin:      '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  clock:    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chevron:  '<path d="m6 15 6-6 6 6"/>',
  close:    '<path d="M6 6l12 12M18 6 6 18"/>',
  shield:   '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.6 7.5 9.5 4.3-.9 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  check:    '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  leaf:     '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-3 6-5.5 9-7"/>',
  globe:    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  whatsapp: '<path d="M4 20l1.3-4A8.5 8.5 0 1 1 8.2 19L4 20Z"/><path d="M9 8.6c0 3.4 2.8 6.4 6.3 6.4l1-1.4-1.9-1-1 .8a4.4 4.4 0 0 1-2.4-2.4l.8-1-1-1.9L9 8.6Z"/>',
  instagram:'<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor"/>',
  facebook: '<path d="M14 21v-7.5h2.6l.4-3H14V8.7c0-.9.3-1.5 1.6-1.5H17V4.5a19 19 0 0 0-2.4-.1c-2.4 0-4 1.4-4 4.1v2H8v3h2.6V21"/>',
  youtube:  '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3V9Z" fill="currentColor"/>',
  tiktok:   '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2.3 4.4 5 4.6"/>',
  x:        '<path d="M4 4l16 16M20 4 4 20"/>',
  flame:    '<path d="M12 21c-3.9 0-6.5-2.7-6.5-6.3 0-4.2 3.6-6 4.4-10.7 2.9 1.9 4.8 4.6 4.8 7.6.9-.5 1.6-1.5 1.9-2.8 1.3 1.4 1.9 3.3 1.9 5.4 0 3.9-2.7 6.8-6.5 6.8Z"/><path d="M12 21c-1.6 0-2.8-1.2-2.8-2.8 0-1.8 1.6-2.8 2.8-4.7 1.2 1.9 2.8 2.9 2.8 4.7 0 1.6-1.2 2.8-2.8 2.8Z"/>',
  bowl:     '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z"/><path d="M8 7.5c0-1.4 1-1.6 1-3M12 7.5c0-1.4 1-1.6 1-3M16 7.5c0-1.4 1-1.6 1-3"/>',
  drop:     '<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3Z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  hands:    '<path d="M12 20c-2-1.4-7-4.7-7-8.6A3.4 3.4 0 0 1 12 9a3.4 3.4 0 0 1 7 2.4c0 3.9-5 7.2-7 8.6Z"/><path d="M12 9V4"/>',
  alert:    '<path d="M12 3.5 21 19H3L12 3.5Z"/><path d="M12 10v4M12 16.8v.2"/>',
  gift:     '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 4 8.3 4.5C6.6 4.9 7 8 12 8Zm0 0s1.5-4 3.7-3.5C17.4 4.9 17 8 12 8Z"/>',
  book:     '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z"/><path d="M12 6.5v13"/>',
  pause:    '<path d="M9 5v14M15 5v14"/>',
  play:     '<path d="M7 4.5v15L19.5 12 7 4.5Z"/>',
  left:     '<path d="m15 5-7 7 7 7"/>',
  right:    '<path d="m9 5 7 7-7 7"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  plus:     '<path d="M12 5v14M5 12h14"/>',
  users:    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.7.8 2.7 2.5 3 5.2"/>',
  send:     '<path d="M21 3 3 10.5l7 3 3 7L21 3Z"/><path d="m10 13.5 4.5-4.5"/>',
  star8:    '<path d="M6.3 6.3h11.4v11.4H6.3zM12 3.9l8.1 8.1-8.1 8.1L3.9 12z"/>',
};

export function icon(name, className = '') {
  const paths = PATHS[name];
  if (!paths) return '';
  return `<svg class="icon icon--${name}${className ? ` ${className}` : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
}

/* Taiba's thread between sections, in Hayaat gold. */
export const thread = () => `
  <div class="thread" data-thread aria-hidden="true">
    <span class="thread-line"></span>
    <svg class="thread-star" viewBox="0 0 24 24">${PATHS.star8}</svg>
  </div>`;
