/* ==========================================================================
   /appeals            every appeal, with filter buttons
   /appeals/<slug>     one page per appeal, made from the same template

   Every word comes from content.js → appeals (each appeal) and
   content.js → pages.appeals / pages.appeal (the words around them).

   Add an appeal to content.js and its page, its card and its place in every
   donate dropdown all appear by themselves.
   ========================================================================== */

import { esc, rich, icon, img, show, isTodo, real, money, thread, donateLinkAttrs } from '../lib/html.mjs';
import { quickDonate, appealCard, appealTags, pageHero, preloadImage, sectionHead, shareButtons } from '../lib/components.mjs';
import { policy } from './home.mjs';

/* ---- /appeals -------------------------------------------------------------
   The filters work in the browser (site.js → mountAppealFilter), and read
   the address too: the "Our work" cards link to /appeals?category=winter
   and the country panels to /appeals?country=lebanon. With no JavaScript,
   every appeal is simply shown. */
function listPage(content) {
  const t = content.pages.appeals;
  const used = new Set(content.appeals.map((a) => a.category));
  const chips = Object.entries(t.categories)
    .filter(([key]) => used.has(key))
    .map(([key, label]) => `<button class="chip" type="button" data-filter="${esc(key)}" aria-pressed="false">${esc(label)}</button>`)
    .join('');
  const countryNames = Object.fromEntries(content.countries.map((c) => [c.slug, c.name]));
  const general = content.appeals.find((a) => a.slug === content.donate.defaultAppeal);

  return {
    path: '/appeals',
    title: t.seo.title,
    description: t.seo.description,
    tone: 'over',
    body: `
${pageHero({ label: t.label, heading: t.heading, text: t.text })}

<section class="section appeals appeals-page" aria-label="All appeals" data-appeal-filter
         data-category-names='${esc(JSON.stringify(t.categories))}' data-country-names='${esc(JSON.stringify(countryNames))}'>
  <div class="shell">
    <div class="filters" role="group" aria-label="Show appeals for" data-reveal="text">
      <button class="chip" type="button" data-filter="" aria-pressed="true">All appeals</button>
      ${chips}
      <button class="chip chip--clear" type="button" data-filter-country hidden>${icon('pin')}<span data-filter-country-name></span>${icon('close')}<span class="sr-only">Show every country</span></button>
    </div>
    <h2 class="sr-only">All appeals</h2>
    <p class="filters-status sr-only" aria-live="polite" data-filter-status></p>

    <div class="appeal-grid">${content.appeals.map((appeal) => appealCard(content, appeal)).join('')}
    </div>

    <div class="appeals-empty" data-appeal-empty hidden>
      <p class="lead">${esc(t.empty)}</p>
      ${general ? `<p><a class="btn btn--donate" ${donateLinkAttrs(content, { appeal: general.slug })}><span class="btn-label">${icon('heart')}Give where most needed</span></a>
      <button class="btn btn--ghost" type="button" data-filter-reset>See all appeals</button></p>` : ''}
    </div>
  </div>
</section>
${thread()}
${policy(content)}`,
  };
}

/* ---- /appeals/<slug> -------------------------------------------------------- */
function appealPage(content, appeal) {
  const t = content.pages.appeal;
  const story = Array.isArray(appeal.story) ? appeal.story : [];
  const gallery = (appeal.gallery ?? []).filter((g) => g?.src);
  const country = content.countries.find((c) => c.slug === appeal.country);
  const others = content.appeals.filter((a) => a.slug !== appeal.slug && a.slug !== 'general').slice(0, 3);
  const symbol = content.donate.symbol;

  /* "What your gift can do": each line is a button for exactly that amount.
     Until the charity gives real costs, the amber marker says so. */
  const gives = real(appeal.gives) ?? [];
  const givesHtml = isTodo(appeal.gives) || !gives.length
    ? (isTodo(appeal.gives) ? `<p>${show(appeal.gives, { asExample: false })}</p>` : '')
    : `<ul class="gives">${gives.map((g) => `
        <li><a class="give-row" ${donateLinkAttrs(content, { amount: g.amount, appeal: appeal.slug })}>
          <span class="give-amount">${money(g.amount, symbol)}</span>
          <span class="give-text">${esc(g.text)}</span>
          ${icon('arrow')}
        </a></li>`).join('')}
      </ul>`;

  const meta = [
    country ? `<span class="tag tag--dark">${icon('pin')}${esc(country.name)}</span>` : '',
    appealTags(appeal),
  ].join('');

  return {
    path: `/appeals/${appeal.slug}`,
    title: appeal.title,
    description: appeal.summary,
    image: /^https?:/.test(real(appeal.image?.src) ?? '') ? '' : real(appeal.image?.src),
    tone: 'over',
    preload: preloadImage(appeal.image),
    body: `
${pageHero({
  label: appeal.kicker,
  heading: appeal.title,
  text: appeal.summary,
  image: appeal.image,
  crumbs: [{ label: 'Appeals', href: '/appeals' }],
  tall: true,
  extra: `
    <div class="page-hero-tags">${meta}</div>
    <p class="page-hero-actions">
      <a class="btn btn--donate btn--large" href="#give" data-magnetic><span class="btn-label">${icon('heart')}Donate now</span></a>
    </p>`,
})}

<section class="section appeal-body" aria-label="${esc(appeal.title)}">
  <div class="shell appeal-layout">

    <aside class="give-card" id="give" aria-labelledby="give-heading">
      <h2 class="display-4" id="give-heading">${esc(t.donateHeading)}</h2>
      ${appeal.zakatEligible ? `<p class="give-note">${icon('check')}You can give your Zakat to this appeal.</p>` : ''}
      ${quickDonate(content, { id: 'appeal', appeal: appeal.slug })}
      <p class="micro give-secure">${icon('shield')}${esc(content.pages.donate.secure)}</p>
    </aside>

    <article class="appeal-story">
      <span class="label" data-reveal="text">${esc(t.storyHeading)}</span>
      <div class="prose appeal-prose">
        ${story.map((p, i) => `<p${i === 0 ? ' class="appeal-first"' : ''} data-reveal="text">${esc(p)}</p>`).join('\n        ')}
      </div>

      ${gallery.length ? `
      <div class="appeal-gallery">
        ${gallery.map((g, i) => `<figure class="curtain${i === 0 ? ' appeal-gallery-wide' : ''}" data-reveal="curtain">${img(g, { sizes: i === 0 ? '(max-width: 860px) 100vw, 60vw' : '(max-width: 860px) 50vw, 30vw' })}</figure>`).join('')}
      </div>` : ''}

      ${givesHtml ? `
      <div class="appeal-gives">
        <h2 class="display-3" data-reveal="lines">${esc(t.givesHeading)}</h2>
        ${givesHtml}
      </div>` : ''}

      <div class="appeal-share">
        <h2 class="display-4">${esc(t.shareHeading)}</h2>
        <p>${esc(t.shareText)}</p>
        ${shareButtons(appeal.title)}
      </div>
    </article>
  </div>
</section>

${others.length ? `
${thread()}
<section class="section appeals" aria-labelledby="more-heading">
  <div class="shell">
    ${sectionHead({ heading: t.moreHeading, id: 'more-heading' })}
    <div class="appeal-grid">${others.map((a) => appealCard(content, a)).join('')}</div>
  </div>
</section>` : ''}`,
  };
}

export default function appeals(content) {
  return [listPage(content), ...content.appeals.map((appeal) => appealPage(content, appeal))];
}
