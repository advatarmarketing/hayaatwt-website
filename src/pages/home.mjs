/* ==========================================================================
   / — THE HOMEPAGE.

   Top to bottom, in the order of the brief:
     1-2  top bar and header          (from layout.mjs, on every page)
     3    hero slides
     4    quick-donate bar, overlapping the hero
     5    emergency spotlight          (sticky storytelling)
     6    impact counters
     7    who we are                   (the statement fills in as you scroll)
     8    100% donation policy band
     9    appeals grid
     10   our work
     11   where we work                (country selector)
     12   stories                      (only appears once there are real ones)
     13   events and news              (only appears once there are some)
     14   get involved
     15-16 newsletter, socials, footer (from layout.mjs)

   Every word comes from content.js → home (and appeals, impact, ...).
   ========================================================================== */

import { esc, rich, icon, img, show, has, real, isTodo, number, money, thread, donateLinkAttrs } from '../lib/html.mjs';
import { quickDonate, appealCard, appealTags } from '../lib/components.mjs';

const PROGRAMME_ICONS = {
  emergency: 'alert', winter: 'flame', food: 'bowl', water: 'drop',
  orphans: 'hands', children: 'gift', education: 'book',
};

const findAppeal = (content, slug) => content.appeals.find((a) => a.slug === slug);

/* ---- 3. Hero ------------------------------------------------------------- */
function hero(content) {
  const slides = content.home.hero.slice(0, 3);
  const many = slides.length > 1;

  const slideHtml = slides.map((slide, i) => {
    const appeal = findAppeal(content, slide.appeal) ?? {};
    const Heading = i === 0 ? 'h1' : 'h2';
    const video = slide.video
      ? `<video class="hero-video" data-hero-video muted playsinline loop preload="none" aria-hidden="true" tabindex="-1"><source src="${esc(slide.video)}" type="video/mp4"></video>`
      : '';
    return `
    <div class="hero-slide" data-slide${i === 0 ? ' data-active' : ' inert aria-hidden="true"'}
         role="group" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}">
      <div class="hero-media">
        ${img(slide.image, { sizes: '100vw', eager: i === 0, className: 'hero-image' })}
        ${video}
      </div>
      <div class="shell hero-content">
        <span class="label hero-label">${esc(slide.label)}</span>
        <${Heading} class="hero-heading" data-hero-lines>${rich(slide.heading)}</${Heading}>
        <p class="hero-text">${esc(slide.text)}</p>
        <div class="hero-actions">
          <a class="btn btn--donate btn--large" ${donateLinkAttrs(content, { appeal: slide.appeal })} data-magnetic>
            <span class="btn-label">${icon('heart')}${esc(slide.cta || 'Donate now')}</span>
          </a>
          ${appeal.slug && appeal.slug !== 'general'
            ? `<a class="btn btn--ghost is-light btn--large" href="/appeals/${esc(appeal.slug)}">Learn more</a>`
            : `<a class="btn btn--ghost is-light btn--large" href="/appeals">Our appeals</a>`}
        </div>
      </div>
    </div>`;
  }).join('');

  const controls = many ? `
    <div class="shell hero-controls" data-hero-controls>
      <div class="hero-buttons">
        <button class="hero-button" type="button" data-hero-prev aria-label="Previous slide">${icon('left')}</button>
        <button class="hero-button" type="button" data-hero-next aria-label="Next slide">${icon('right')}</button>
        <button class="hero-button" type="button" data-hero-pause aria-label="Pause the slides" aria-pressed="false">${icon('pause')}${icon('play')}</button>
      </div>
      <ol class="hero-progress" aria-label="Choose a slide">
        ${slides.map((slide, i) => `
        <li><button type="button" data-hero-go="${i}" aria-label="Slide ${i + 1}: ${esc(slide.label)}"${i === 0 ? ' aria-current="true"' : ''}>
          <span class="hero-progress-label">${String(i + 1).padStart(2, '0')}</span>
          <span class="hero-progress-track"><span class="hero-progress-fill"></span></span>
        </button></li>`).join('')}
      </ol>
    </div>` : '';

  return `
<section class="hero on-night" data-hero${many ? ' data-many' : ''} aria-roledescription="carousel" aria-label="Featured appeals">
  <div class="hero-slides">${slideHtml}
  </div>
  ${controls}
</section>`;
}

/* ---- 4. Quick-donate bar ---------------------------------------------------- */
function quickDonateBar(content) {
  return `
<section class="qd-overlap" aria-labelledby="qd-heading">
  <div class="shell">
    <div class="qd-card" data-reveal="rise">
      <h2 class="qd-card-title" id="qd-heading">${icon('heart')}${esc(content.home.quickDonate.heading)}</h2>
      ${quickDonate(content, { id: 'hero' }).replace('class="qd"', 'class="qd qd--wide"')}
    </div>
  </div>
</section>`;
}

/* ---- 5. Emergency spotlight ------------------------------------------------ */
function emergency(content) {
  const appeal = content.appeals.find((a) => a.emergency);
  if (!appeal) return '';
  const e = content.home.emergency;
  const pictures = (appeal.gallery?.length ? appeal.gallery : [appeal.image]);
  const pictureFor = (i) => pictures[Math.min(i, pictures.length - 1)];

  const steps = e.steps.map((step, i) => {
    const last = i === e.steps.length - 1;
    const words = appeal.story[i] ?? '';
    const amounts = last ? `
        <div class="emergency-give">
          <div class="emergency-amounts">
            ${e.amounts.map((amount) => `<a class="amount-link" ${donateLinkAttrs(content, { appeal: appeal.slug, amount })}>${money(amount, content.donate.symbol)}</a>`).join('')}
          </div>
          <div class="fd-row">
            <a class="btn btn--donate btn--large" ${donateLinkAttrs(content, { appeal: appeal.slug })} data-magnetic><span class="btn-label">${icon('heart')}Donate to this appeal</span></a>
            <a class="link-arrow" href="/appeals/${esc(appeal.slug)}">${esc(e.more)} ${icon('arrow')}</a>
          </div>
        </div>` : '';
    return `
      <div class="story-step" data-story-step>
        <div class="story-step-media">${img(pictureFor(i), { sizes: '100vw' })}</div>
        <span class="label">${String(i + 1).padStart(2, '0')} · ${esc(step.label)}</span>
        <h3 class="display-3">${rich(step.heading)}</h3>
        ${words ? `<p class="lead">${esc(words)}</p>` : ''}
        ${amounts}
      </div>`;
  }).join('');

  return `
<section class="section emergency on-night has-pattern" aria-labelledby="emergency-heading">
  <div class="shell">
    <header class="section-head">
      <span class="label" data-reveal="text">${esc(e.label)}</span>
      <h2 class="display-2" id="emergency-heading" data-reveal="lines">${esc(appeal.title)}</h2>
      <p class="lead" data-reveal="text">${esc(appeal.summary)}</p>
      <div class="emergency-tags" data-reveal="text">${appealTags(appeal)}</div>
    </header>
    <div class="story" data-story>
      <div class="story-media" aria-hidden="true">
        <div class="story-media-inner" data-scrub-zoom>
          ${pictures.map((picture) => img({ ...picture, alt: '' }, { sizes: '(max-width: 860px) 100vw, 50vw' })).join('')}
        </div>
      </div>
      <div class="story-steps">${steps}
      </div>
    </div>
  </div>
</section>`;
}

/* ---- 6. Impact counters ------------------------------------------------------ */
function impact(content) {
  const h = content.home.impact;
  const stats = content.impact.map((stat) => {
    const value = isTodo(stat.value)
      ? show(stat.value, { asExample: false })
      : `<span class="count" data-count="${Number(stat.value)}" data-suffix="${esc(stat.suffix ?? '')}">${number(stat.value)}${esc(stat.suffix ?? '')}</span>`;
    return `
      <div class="impact-stat" data-reveal="text">
        <p class="impact-value">${value}</p>
        <p class="impact-label">${esc(stat.label)}</p>
      </div>`;
  }).join('');
  return `
<section class="section impact on-dark has-pattern" aria-labelledby="impact-heading">
  <div class="shell">
    <header class="section-head section-head--center">
      <span class="label" data-reveal="text">${esc(h.label)}</span>
      <h2 class="display-2" id="impact-heading" data-reveal="lines">${rich(h.heading)}</h2>
    </header>
    <div class="impact-grid">${stats}
    </div>
    <p class="impact-note micro" data-reveal="text">${show(h.note)}</p>
  </div>
</section>`;
}

/* ---- 7. Who we are ------------------------------------------------------------ */
function about(content) {
  const a = content.home.about;
  return `
<section class="section section--air about" aria-labelledby="about-heading">
  <div class="shell about-grid">
    <figure class="about-media curtain" data-reveal="curtain">
      ${img(a.image, { sizes: '(max-width: 860px) 100vw, 42vw' })}
      <span class="about-badge" aria-hidden="true"><span class="arabic" lang="ar">حياة</span><small>Hayaat · life</small></span>
    </figure>
    <div class="about-copy">
      <span class="label" data-reveal="text" id="about-heading">${esc(a.label)}</span>
      <p class="about-statement" data-scrub-words>${esc(a.statement)}</p>
      <p class="lead" data-reveal="text">${esc(a.text)}</p>
      <p data-reveal="text"><a class="link-arrow" href="${esc(a.link.href)}">${esc(a.link.label)} ${icon('arrow')}</a></p>
    </div>
  </div>
</section>`;
}

/* ---- 8. 100% donation policy ------------------------------------------------ */
export function policy(content, { id = 'policy-band' } = {}) {
  const p = content.policy;
  const h = content.home.policy;
  return `
<section class="section policy on-night" id="${id}" aria-labelledby="policy-heading">
  <div class="policy-glow" aria-hidden="true"></div>
  <div class="shell policy-grid">
    <div class="policy-figure" aria-hidden="true">
      <span class="count" data-count="100" data-suffix="%" data-duration="2000">100%</span>
      <svg class="policy-ring" viewBox="0 0 200 200"><circle cx="100" cy="100" r="96"/></svg>
    </div>
    <div class="policy-copy">
      <span class="label" data-reveal="text">${esc(h.label)}</span>
      <h2 class="display-2" id="policy-heading" data-reveal="lines">${rich(p.headline)}</h2>
      <p class="lead" data-reveal="text">${esc(p.short)}</p>
      <ul class="policy-points">
        ${p.points.map((point) => `<li data-reveal="text">${icon('check')}<span>${esc(point)}</span></li>`).join('')}
      </ul>
      <p data-reveal="text"><a class="link-arrow" href="${esc(h.link.href)}">${esc(h.link.label)} ${icon('arrow')}</a></p>
      ${has(p.confirmed) ? '' : `<p class="micro">${show(p.confirmed)}</p>`}
    </div>
  </div>
</section>`;
}

/* ---- 9. Appeals grid --------------------------------------------------------- */
function appeals(content) {
  const h = content.home.appeals;
  const list = content.appeals.slice(0, 6);
  return `
<section class="section appeals" aria-labelledby="appeals-heading">
  <div class="shell">
    <header class="section-head section-head--split">
      <div>
        <span class="label" data-reveal="text">${esc(h.label)}</span>
        <h2 class="display-2" id="appeals-heading" data-reveal="lines">${rich(h.heading)}</h2>
      </div>
      <div>
        <p class="lead" data-reveal="text">${esc(h.text)}</p>
        <p data-reveal="text"><a class="link-arrow" href="${esc(h.link.href)}">${esc(h.link.label)} ${icon('arrow')}</a></p>
      </div>
    </header>
    <div class="appeal-grid">${list.map((appeal) => appealCard(content, appeal)).join('')}
    </div>
  </div>
</section>`;
}

/* ---- 10. Our work ------------------------------------------------------------- */
export function programmes(content) {
  const h = content.home.programmes;
  const cards = content.programmes.map((p) => `
      <a class="programme" href="/appeals?category=${esc(p.key)}" data-reveal="rise">
        <span class="programme-icon">${icon(PROGRAMME_ICONS[p.key] ?? 'leaf')}</span>
        <h3 class="display-4">${esc(p.title)}</h3>
        <p>${esc(p.text)}</p>
        <p class="programme-stat">${isTodo(p.stat) ? show(p.stat, { asExample: false }) : esc(p.stat)}</p>
        <span class="programme-arrow" aria-hidden="true">${icon('arrow')}</span>
      </a>`).join('');
  return `
<section class="section programmes on-mint has-pattern" aria-labelledby="programmes-heading">
  <div class="shell">
    <header class="section-head">
      <span class="label" data-reveal="text">${esc(h.label)}</span>
      <h2 class="display-2" id="programmes-heading" data-reveal="lines">${rich(h.heading)}</h2>
    </header>
    <div class="programme-grid">${cards}
    </div>
  </div>
</section>`;
}

/* ---- 11. Where we work --------------------------------------------------------
   Real tabs: arrow keys move between countries, and a screen reader hears
   "tab, 1 of 3". With no JavaScript every country's panel is simply shown. */
export function where(content, { id = '' } = {}) {
  const h = content.home.where;
  const countries = content.countries;
  if (!countries.length) return '';
  const tabs = countries.map((c, i) => `
        <button class="where-tab" type="button" role="tab" id="where-tab-${esc(c.slug)}"
                aria-controls="where-panel-${esc(c.slug)}" aria-selected="${i === 0}"${i === 0 ? '' : ' tabindex="-1"'}>
          <span class="where-tab-dot" aria-hidden="true"></span>${esc(c.name)}
        </button>`).join('');
  const panels = countries.map((c, i) => `
      <div class="where-panel on-night" role="tabpanel" id="where-panel-${esc(c.slug)}" aria-labelledby="where-tab-${esc(c.slug)}"${i === 0 ? ' data-on' : ''} tabindex="0">
        <h3 class="display-2">${esc(c.name)}</h3>
        <p class="lead">${show(c.text)}</p>
        <dl class="where-stats">
          ${c.stats.map((s) => `<div><dt>${esc(s.label)}</dt><dd>${isTodo(s.value) ? show(s.value, { asExample: false }) : esc(s.value)}</dd></div>`).join('')}
        </dl>
        <a class="link-arrow" href="/appeals?country=${esc(c.slug)}">Appeals in ${esc(c.name)} ${icon('arrow')}</a>
      </div>`).join('');
  return `
<section class="section where"${id ? ` id="${id}"` : ''} data-where aria-labelledby="where-heading">
  <div class="shell where-grid">
    <div class="where-intro">
      <span class="label" data-reveal="text">${esc(h.label)}</span>
      <h2 class="display-2" id="where-heading" data-reveal="lines">${rich(h.heading)}</h2>
      <p class="lead" data-reveal="text">${esc(h.text)}</p>
      <div class="where-tabs" role="tablist" aria-label="Countries" data-reveal="text">${tabs}
      </div>
    </div>
    <div class="where-stage" data-reveal="rise">
      <div class="where-rings" aria-hidden="true"><span></span><span></span><span></span></div>
      ${panels}
    </div>
  </div>
</section>`;
}

/* ---- 12. Stories (real ones only) ------------------------------------------ */
function stories(content) {
  if (!content.stories.length) return '';
  const h = content.home.stories;
  const cards = content.stories.map((s) => `
      <figure class="story-card" data-reveal="rise">
        ${s.image ? `<div class="story-card-media zoom">${img(s.image, { sizes: '(max-width: 860px) 100vw, 50vw' })}</div>` : ''}
        <blockquote class="display-4">“${esc(s.quote)}”</blockquote>
        <figcaption class="micro">${esc(s.name)}</figcaption>
      </figure>`).join('');
  return `
<section class="section stories" aria-labelledby="stories-heading">
  <div class="shell">
    <header class="section-head">
      <span class="label" data-reveal="text">${esc(h.label)}</span>
      <h2 class="display-2" id="stories-heading" data-reveal="lines">${rich(h.heading)}</h2>
    </header>
    <div class="story-grid">${cards}</div>
  </div>
</section>`;
}

/* ---- 13. Events and news ---------------------------------------------------- */
const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const formatDate = (iso) => { const d = new Date(`${iso}T12:00:00`); return Number.isNaN(d) ? esc(iso) : DATE.format(d); };

function updates(content) {
  const h = content.home.updates;
  const today = new Date().toISOString().slice(0, 10);
  const events = content.events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const news = content.news.filter((n) => !n.draft).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  if (!events.length && !news.length) return '';

  const eventCards = events.map((e) => `
      <article class="update-card" data-reveal="rise">
        ${e.image ? `<div class="update-card-media zoom">${img(e.image, { sizes: '(max-width: 860px) 100vw, 33vw' })}</div>` : ''}
        <p class="update-meta">${icon('calendar')}${formatDate(e.date)}${e.time ? ` · ${esc(e.time)}` : ''}${e.place ? ` · ${esc(e.place)}` : ''}</p>
        <h3 class="display-4">${e.link ? `<a href="${esc(e.link)}">${esc(e.title)}</a>` : esc(e.title)}</h3>
        ${e.text ? `<p>${esc(e.text)}</p>` : ''}
      </article>`).join('');
  const newsCards = news.map((n) => `
      <article class="update-card" data-reveal="rise">
        ${n.image ? `<a class="update-card-media zoom" href="/news/${esc(n.slug)}" tabindex="-1" aria-hidden="true">${img(n.image, { sizes: '(max-width: 860px) 100vw, 33vw' })}</a>` : ''}
        <p class="update-meta">${formatDate(n.date)}</p>
        <h3 class="display-4"><a href="/news/${esc(n.slug)}">${esc(n.title)}</a></h3>
        ${n.summary ? `<p>${esc(n.summary)}</p>` : ''}
      </article>`).join('');

  const block = (label, heading, cards, link) => cards ? `
    <div class="updates-block">
      <header class="section-head section-head--split">
        <div><span class="label" data-reveal="text">${esc(label)}</span><h2 class="display-3" data-reveal="lines">${rich(heading)}</h2></div>
        <p data-reveal="text"><a class="link-arrow" href="${link}">See all ${icon('arrow')}</a></p>
      </header>
      <div class="update-grid">${cards}</div>
    </div>` : '';

  return `
<section class="section updates" aria-label="Events and news">
  <div class="shell">
    ${block(h.eventsLabel, h.eventsHeading, eventCards, '/get-involved#events')}
    ${block(h.newsLabel, h.newsHeading, newsCards, '/news')}
  </div>
</section>`;
}

/* ---- 14. Get involved ----------------------------------------------------- */
function involved(content) {
  const h = content.home.involved;
  const cards = h.cards.map((card) => `
      <a class="involve-card zoom-host" href="${esc(card.link.href)}" data-reveal="rise">
        <span class="involve-media parallax">${img(card.image, { sizes: '(max-width: 860px) 100vw, 50vw', attrs: 'data-parallax="0.1"' })}</span>
        <span class="involve-body">
          <span class="display-3 involve-title">${esc(card.title)}</span>
          <span class="involve-text">${esc(card.text)}</span>
          <span class="link-arrow">${esc(card.link.label)} ${icon('arrow')}</span>
        </span>
      </a>`).join('');
  return `
<section class="section involved" aria-labelledby="involved-heading">
  <div class="shell">
    <header class="section-head section-head--center">
      <span class="label" data-reveal="text">${esc(h.label)}</span>
      <h2 class="display-2" id="involved-heading" data-reveal="lines">${rich(h.heading)}</h2>
    </header>
    <div class="involve-grid">${cards}
    </div>
  </div>
</section>`;
}

/* ---- The page ------------------------------------------------------------------ */
export default function home(content) {
  const first = content.home.hero[0];
  const firstSrc = real(first.image.src);
  /* The first hero picture is what a visitor sees first, so the browser is
     told to fetch it before anything else (this is what speed tests call the
     "largest contentful paint"). */
  const preload = firstSrc && !/^https?:/.test(firstSrc)
    ? `<link rel="preload" as="image" imagesrcset="${[640, 1280, 1920].map((w) => `${firstSrc}-${w}.webp ${w}w`).join(', ')}" imagesizes="100vw" fetchpriority="high">`
    : '';

  return {
    path: '/',
    title: content.home.seo.title,
    description: content.home.seo.description,
    tone: 'over',
    preload,
    body: [
      hero(content),
      quickDonateBar(content),
      emergency(content),
      impact(content),
      about(content),
      policy(content),
      appeals(content),
      thread(),
      programmes(content),
      where(content),
      stories(content),
      updates(content),
      thread(),
      involved(content),
    ].join('\n'),
  };
}
