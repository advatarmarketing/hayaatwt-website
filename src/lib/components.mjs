/* ==========================================================================
   Pieces used on more than one page.
   ========================================================================== */

import { esc, rich, icon, real, has, img, donateLinkAttrs } from './html.mjs';

/*
  THE QUICK-DONATE FORM: One-off / Monthly, the preset amounts plus "Other",
  which appeal, and a Donate button.

  `id` must be different for each copy on a page (the radio buttons need
  their own names), e.g. "hero", "bar", "page".

  It is a real form. With JavaScript, site.js turns the choices into the
  charity's donation link. Without it, the browser simply goes to /donate
  with the choices in the address — so it always does something sensible.
*/
export function quickDonate(content, { id, appeal = '', compact = false, frequency = 'once', amount } = {}) {
  const { donate, appeals } = content;
  const chosen = amount ?? donate.defaultAmount;
  const selectedAppeal = appeal || donate.defaultAppeal;
  const name = (field) => `${field}-${id}`;

  const amountButtons = donate.amounts.map((value) => `
      <input type="radio" id="${name('amt')}-${value}" name="amount" value="${value}"${value === chosen ? ' checked' : ''}>
      <label class="amount" for="${name('amt')}-${value}">${esc(donate.symbol)}${value}</label>`).join('');

  const options = appeals.map((a) => `
        <option value="${esc(a.slug)}"${a.slug === selectedAppeal ? ' selected' : ''}>${esc(a.title)}</option>`).join('');

  return `
  <form class="qd${compact ? ' qd--compact' : ''}" action="/donate" method="get" data-quick-donate>
    <div class="qd-row">
      <fieldset class="toggle" aria-label="How often">
        <input type="radio" id="${name('once')}" name="frequency" value="once"${frequency !== 'monthly' ? ' checked' : ''}>
        <label for="${name('once')}">One-off</label>
        <input type="radio" id="${name('monthly')}" name="frequency" value="monthly"${frequency === 'monthly' ? ' checked' : ''}>
        <label for="${name('monthly')}">Monthly</label>
        <span class="toggle-pill" aria-hidden="true"></span>
      </fieldset>
    </div>

    <fieldset class="amounts" aria-label="Amount">
      ${amountButtons}
      <input type="radio" id="${name('amt')}-other" name="amount" value="other">
      <label class="amount" for="${name('amt')}-other">Other</label>
    </fieldset>

    <label class="other-amount" data-other-amount data-symbol="${esc(donate.symbol)}" hidden>
      <span class="sr-only">Your amount in pounds</span>
      <input class="input" type="number" name="other" inputmode="decimal" min="1" step="1" placeholder="Your amount">
    </label>

    <label class="field">
      <span class="sr-only">Which appeal</span>
      <select class="select" name="appeal">${options}
      </select>
    </label>

    <button class="btn btn--donate btn--large btn--block" type="submit" data-magnetic>
      <span class="btn-label">${icon('heart')}<span data-qd-label>Donate</span></span>
    </button>
    ${real(donate.giftAid) ? `<p class="qd-note">${icon('leaf')}UK taxpayer? Add 25% with Gift Aid at checkout, at no cost to you.</p>` : ''}
  </form>`;
}


/* The tag on an appeal card or page: what kind of giving it is. */
export function appealTags(appeal) {
  const tags = [];
  if (appeal.emergency || appeal.category === 'emergency') tags.push('<span class="tag tag--emergency">Emergency</span>');
  if (appeal.zakatEligible) tags.push(`<span class="tag">${icon('check')}Zakat eligible</span>`);
  if (appeal.category === 'water') tags.push('<span class="tag tag--gold">Sadaqah Jariyah</span>');
  return tags.join('');
}

/*
  AN APPEAL CARD — used in the homepage grid and on the Appeals page.
  The whole picture and title link to the appeal's own page; the green
  button goes straight to donate for that appeal.
*/
export function appealCard(content, appeal, { sizes = '(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw' } = {}) {
  const href = `/appeals/${esc(appeal.slug)}`;
  return `
  <article class="appeal-card zoom-host" data-reveal="rise" data-category="${esc(appeal.category ?? '')}" data-country="${esc(appeal.country ?? '')}">
    <a class="appeal-card-media zoom" href="${href}" tabindex="-1" aria-hidden="true">
      ${img(appeal.image, { sizes })}
      <span class="appeal-card-tags">${appealTags(appeal)}</span>
    </a>
    <div class="appeal-card-body">
      <span class="label label--plain">${esc(appeal.kicker)}</span>
      <h3 class="display-4"><a href="${href}">${esc(appeal.title)}</a></h3>
      <p>${esc(appeal.summary)}</p>
      <div class="appeal-card-actions">
        <a class="btn btn--donate" ${donateLinkAttrs(content, { appeal: appeal.slug })}><span class="btn-label">${icon('heart')}Donate</span></a>
        <a class="link-arrow" href="${href}">Learn more ${icon('arrow')}<span class="sr-only"> about ${esc(appeal.title)}</span></a>
      </div>
    </div>
  </article>`;
}


/*
  THE BANNER AT THE TOP OF EVERY PAGE (other than the homepage).
  Its words arrive with a CSS animation that starts the moment the page is
  drawn (not when the script has loaded), so the page looks ready at once.
  Dark green, with an optional photograph behind it. The header sits over
  it, see-through, exactly as it does over the homepage hero, so moving
  between pages feels like one site.

    label    the small green word above the heading
    heading  the page's one <h1>. *stars* for the green italic
    text     a sentence under it
    image    optional { src, alt } from content.js
    extra    any HTML to go under the text (buttons, tags, a date)
    crumbs   optional [{ label, href }] — "Appeals / Winter for Refugees"
*/
export function pageHero({ label = '', heading, text = '', image = null, extra = '', crumbs = [], tall = false, compact = false }) {
  const trail = crumbs.length ? `
      <nav class="crumbs ph-in" aria-label="You are here">
        <ol>${crumbs.map((c) => `<li><a href="${esc(c.href)}">${esc(c.label)}</a></li>`).join('')}</ol>
      </nav>` : '';
  return `
<section class="page-hero on-night has-pattern${image ? ' page-hero--image' : ''}${tall ? ' page-hero--tall' : ''}${compact ? ' page-hero--compact' : ''}">
  ${image ? `<div class="page-hero-media" aria-hidden="true">${img({ ...image, alt: '' }, { sizes: '100vw', eager: true, className: 'page-hero-image' })}</div>` : ''}
  <div class="shell page-hero-content">
    ${trail}
    ${label ? `<span class="label ph-in" style="--d:1">${esc(label)}</span>` : ''}
    <h1 class="display-1 page-hero-heading ph-in" style="--d:2">${rich(heading)}</h1>
    ${text ? `<p class="lead page-hero-text ph-in" style="--d:3">${esc(text)}</p>` : ''}
    ${extra ? `<div class="page-hero-extra ph-in" style="--d:4">${extra}</div>` : ''}
  </div>
</section>`;
}

/* The first hero picture, fetched before anything else (it's the biggest
   thing on screen, so it decides how fast the page feels). */
export function preloadImage(image) {
  const src = real(image?.src);
  if (!src || /^https?:/.test(src)) return '';
  return `<link rel="preload" as="image" imagesrcset="${[640, 1280, 1920].map((w) => `${src}-${w}.webp ${w}w`).join(', ')}" imagesizes="100vw" fetchpriority="high">`;
}

/* A section's label + heading (+ text), the same way everywhere. */
export function sectionHead({ label = '', heading = '', text = '', id = '', center = false, level = 2, size = 'display-2' }) {
  return `
    <header class="section-head${center ? ' section-head--center' : ''}">
      ${label ? `<span class="label" data-reveal="text">${esc(label)}</span>` : ''}
      <h${level} class="${size}"${id ? ` id="${id}"` : ''} data-reveal="lines">${rich(heading)}</h${level}>
      ${text ? `<p class="lead" data-reveal="text">${esc(text)}</p>` : ''}
    </header>`;
}

/*
  SHARE BUTTONS: WhatsApp (where most UK Muslim communities share appeals),
  Facebook, and "Copy link". On a phone, "Share" opens the phone's own share
  sheet instead. The address is the page's own, worked out in the browser,
  so it is right wherever the site is hosted.
*/
export function shareButtons(title) {
  return `
    <div class="share" data-share data-share-title="${esc(title)}">
      <a class="share-btn" data-share-whatsapp href="https://wa.me/" target="_blank" rel="noopener">${icon('whatsapp')}<span>WhatsApp</span></a>
      <a class="share-btn" data-share-facebook href="https://www.facebook.com/sharer/sharer.php" target="_blank" rel="noopener">${icon('facebook')}<span>Facebook</span></a>
      <button class="share-btn" type="button" data-share-copy>${icon('globe')}<span>Copy link</span></button>
      <button class="share-btn share-btn--native" type="button" data-share-native hidden>${icon('arrow')}<span>Share</span></button>
    </div>`;
}

/*
  A FORM THAT SENDS TO A FORM SERVICE (contact, volunteer).
  `action` is the link from content.js → forms. While it's a TODO, the form
  is still shown, but sending it explains that it isn't connected yet,
  rather than losing the message.
*/
export function formAttrs(action) {
  return has(action)
    ? `action="${esc(action)}" method="post" data-form`
    : 'action="#" method="post" data-form data-form-missing';
}
