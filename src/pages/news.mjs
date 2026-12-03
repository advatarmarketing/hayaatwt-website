/* ==========================================================================
   /news               every article, newest first
   /news/<slug>        one page per article, made from the same template

   Articles: content.js → news. Words around them: content.js → pages.news.
   An article marked `draft: true` gets its page (so it can be checked) but
   is hidden from Google, from this list and from the homepage.
   ========================================================================== */

import { esc, icon, img, show, has, real, thread, donateLinkAttrs } from '../lib/html.mjs';
import { appealCard, pageHero, preloadImage, sectionHead, shareButtons } from '../lib/components.mjs';
import { formatDate } from './home.mjs';

const newsCard = (n, { headingLevel = 2 } = {}) => `
      <article class="update-card" data-reveal="rise">
        ${n.image ? `<a class="update-card-media zoom" href="/news/${esc(n.slug)}" tabindex="-1" aria-hidden="true">${img(n.image, { sizes: '(max-width: 860px) 100vw, 33vw' })}</a>` : ''}
        <p class="update-meta"><time datetime="${esc(n.date)}">${formatDate(n.date)}</time></p>
        <h${headingLevel} class="display-4"><a href="/news/${esc(n.slug)}">${esc(n.title)}</a></h${headingLevel}>
        ${n.summary ? `<p>${esc(n.summary)}</p>` : ''}
      </article>`;

const byDate = (a, b) => b.date.localeCompare(a.date);

function listPage(content) {
  const t = content.pages.news;
  const articles = content.news.filter((n) => !n.draft).sort(byDate);
  const community = content.social.whatsappCommunity;
  return {
    path: '/news',
    title: t.seo.title,
    description: t.seo.description,
    tone: 'over',
    body: `
${pageHero({ label: t.label, heading: t.heading, text: t.text })}

<section class="section news-list" aria-label="Articles">
  <div class="shell">
    ${articles.length
      ? `<div class="update-grid">${articles.map((n) => newsCard(n)).join('')}</div>`
      : `<div class="empty-note" data-reveal="text">
      <p class="lead">${esc(t.empty)}</p>
      <p class="empty-actions">
        <a class="btn" href="#newsletter-email">${icon('mail')}Join the newsletter</a>
        ${has(community) ? `<a class="btn btn--ghost" href="${esc(community)}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp community</a>` : ''}
      </p>
    </div>`}
  </div>
</section>`,
  };
}

function articlePage(content, article) {
  const t = content.pages.news;
  const body = [].concat(real(article.body) ?? []);
  const appeal = content.appeals.find((a) => a.slug === article.appeal);
  const more = content.news.filter((n) => !n.draft && n.slug !== article.slug).sort(byDate).slice(0, 3);
  const localImage = /^https?:/.test(real(article.image?.src) ?? '') ? '' : real(article.image?.src);

  return {
    path: `/news/${article.slug}`,
    title: article.title,
    description: article.summary,
    image: localImage,
    ogType: 'article',
    noindex: Boolean(article.draft),
    tone: 'over',
    preload: preloadImage(article.image),
    body: `
${pageHero({
  heading: article.title,
  image: article.image,
  crumbs: [{ label: 'News', href: '/news' }],
  extra: `<p class="page-hero-meta">${icon('calendar')}<time datetime="${esc(article.date)}">${formatDate(article.date)}</time>${article.draft ? ' &nbsp;<span class="todo" title="This is an example article. It is hidden until replaced with real news."> Example article</span>' : ''}</p>`,
})}

<article class="section article" aria-label="${esc(article.title)}">
  <div class="shell article-layout">
    <div class="prose article-prose">
      ${article.summary ? `<p class="article-standfirst" data-reveal="text">${esc(article.summary)}</p>` : ''}
      ${body.map((p) => `<p data-reveal="text">${esc(p)}</p>`).join('\n      ')}
    </div>
    <aside class="article-aside">
      ${appeal ? `
      <div class="article-appeal on-night">
        <span class="label">${esc(appeal.kicker)}</span>
        <p class="display-4">${esc(appeal.title)}</p>
        <p>${esc(appeal.summary)}</p>
        <a class="btn btn--donate" ${donateLinkAttrs(content, { appeal: appeal.slug })}><span class="btn-label">${icon('heart')}Donate</span></a>
        <a class="link-arrow" href="/appeals/${esc(appeal.slug)}">About this appeal ${icon('arrow')}</a>
      </div>` : ''}
      <div class="article-share">
        <h2 class="label label--plain">Share this</h2>
        ${shareButtons(article.title)}
      </div>
    </aside>
  </div>
</article>

${more.length ? `
${thread()}
<section class="section news-more" aria-labelledby="more-news-heading">
  <div class="shell">
    ${sectionHead({ heading: t.moreHeading, id: 'more-news-heading' })}
    <div class="update-grid">${more.map((n) => newsCard(n, { headingLevel: 3 })).join('')}</div>
  </div>
</section>` : appeal ? '' : ''}`,
  };
}

export default function news(content) {
  return [listPage(content), ...content.news.map((article) => articlePage(content, article))];
}
