/* ==========================================================================
   THE FRAME EVERY PAGE SITS IN.

   The <head> (title, share previews, fonts), the top bar, the header, the
   menu, the mobile donate bar and the footer. A page only supplies its own
   middle part; this wraps it.
   ========================================================================== */

import { esc, show, has, real, icon, telHref, whatsappHref, donateLinkAttrs, donateHref } from './lib/html.mjs';
import { quickDonate } from './lib/components.mjs';

/**
 * @param content   everything from content.js
 * @param page      { path, title, description, image, body, tone, noindex }
 *                  tone "over" = the page opens on a dark hero, so the header
 *                  starts transparent with light lettering.
 * @param assets    { css, js } version stamps, so a returning visitor's
 *                  browser fetches the new files after a change
 */
export function layout(content, page, assets) {
  const { site } = content;
  const title = page.title ? `${page.title} · ${site.name}` : `${site.name} — ${site.tagline}`;
  const description = page.description || site.description;
  const origin = has(site.url) ? site.url.replace(/\/$/, '') : '';
  const canonical = origin ? `${origin}${page.path === '/' ? '' : page.path}` : '';
  const shareImage = page.image ? `${page.image}-1280.webp` : '/og-default.png';
  const shareImageUrl = origin ? `${origin}${shareImage}` : shareImage;

  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${page.noindex ? '<meta name="robots" content="noindex">\n' : ''}${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n` : ''}<meta name="theme-color" content="#14400D">

<!-- What WhatsApp, Facebook, X and LinkedIn show when this page is shared. -->
<meta property="og:type" content="${page.ogType || 'website'}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(page.title || site.name)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${esc(shareImageUrl)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">\n` : ''}<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image">

<!--
  FONTS. Fraunces (headings) and Manrope (everything else), from Google.
  Loaded WITHOUT holding up the page — the same trick as the Taiba site: it's
  requested as a "print" stylesheet, which the browser fetches without
  waiting, then switched on when it lands. The first paint may use a system
  font for a moment; a readable page now beats a blank one in the right font.
-->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" media="print" onload="this.media='all'" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..500&family=Manrope:wght@400..800&display=swap">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..500&family=Manrope:wght@400..800&display=swap"></noscript>

<link rel="stylesheet" href="/css/site.css?v=${assets.css}">
${page.preload ?? ''}
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">

<!--
  MOTION SWITCH. Runs before anything is drawn. It adds class="js" (so
  controls that need the script, like the slide buttons, can show) and
  class="motion" to
  the page, which is what lets things start hidden and be revealed as you
  scroll. It is NOT added if the visitor has asked their device to reduce
  motion — then nothing is ever hidden. And if the main script hasn't
  arrived within 4 seconds (a bad connection, an error), the class is taken
  away again, so nothing can be left hidden. Content first, always.
-->
<script>
(function(){var d=document.documentElement;d.classList.add('js');try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion')}catch(e){}
setTimeout(function(){if(!window.__hayaatLoaded)d.classList.remove('motion')},4000)})();
</script>
<script type="module" src="/js/site.js?v=${assets.js}"></script>
${structuredData(content, origin)}
</head>
<body${page.bodyClass ? ` class="${page.bodyClass}"` : ''}>
<a class="skip-link" href="#main">Skip to content</a>
${topbar(content)}
${header(content, page)}
<main id="main">
${page.body}
</main>
${footer(content)}
${menu(content, page)}
${donateBar(content)}
<script id="site-config" type="application/json">${configJson(content)}</script>
</body>
</html>
`;
}

/* ---- Top bar ------------------------------------------------------------ */
function topbar(content) {
  const { contact } = content;
  const phone = has(contact.phone)
    ? `<a class="topbar-phone" href="${telHref(contact.phone)}">${icon('phone')}${esc(contact.phone)}</a>`
    : `<span class="topbar-phone">${icon('phone')}${show(contact.phone, { label: 'Phone' })}</span>`;
  const whatsapp = has(contact.whatsapp)
    ? `<a href="${whatsappHref(contact.whatsapp)}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp us</a>`
    : `<span>${icon('whatsapp')}${show(contact.whatsapp, { label: 'WhatsApp' })}</span>`;
  return `
<div class="topbar">
  <div class="shell topbar-inner">
    <a class="topbar-policy" href="/about#policy">${icon('shield')}<span><strong>100%</strong> Donation Policy</span></a>
    <div class="topbar-contact">${phone}${whatsapp}</div>
  </div>
</div>`;
}

/* ---- Header ------------------------------------------------------------- */
const brand = (content, { eager = true } = {}) => `
  <a class="brand" href="/">
    <img class="brand-badge" src="/brand/logo-badge-112.webp" srcset="/brand/logo-badge-112.webp 1x, /brand/logo-badge-168.webp 1.5x, /brand/logo-badge.png 2x" width="56" height="56" alt=""${eager ? '' : ' loading="lazy"'}>
    <span class="brand-name">Hayaat <small>Welfare Trust</small></span><span class="sr-only"> (home)</span>
  </a>`;

const isCurrent = (page, href) => (href === '/' ? page.path === '/' : page.path === href || page.path.startsWith(`${href}/`));

function header(content, page) {
  const links = content.nav.map((item) => `
      <a href="${esc(item.href)}"${isCurrent(page, item.href) ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`).join('');
  return `
<header class="header" data-header${page.tone === 'over' ? ' data-tone="over"' : ''}>
  <div class="shell header-inner">
    ${brand(content)}
    <nav class="nav" aria-label="Main">${links}
    </nav>
    <div class="header-actions">
      <a class="btn btn--donate btn--small" ${donateLinkAttrs(content)} data-magnetic>
        <span class="btn-label">${icon('heart')}Donate</span>
      </a>
      <button class="menu-button" type="button" data-menu-open aria-expanded="false" aria-controls="menu">
        <span aria-hidden="true"></span><span class="sr-only">Menu</span>
      </button>
    </div>
  </div>
</header>`;
}

/* ---- Menu (phones and tablets) ------------------------------------------- */
function menu(content, page) {
  const { contact } = content;
  const links = [...content.nav, { label: 'Contact', href: '/contact' }].map((item) => `
      <a href="${esc(item.href)}"${isCurrent(page, item.href) ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`).join('');
  return `
<div class="menu" id="menu" data-menu role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true" inert>
  <div class="menu-top">
    ${brand(content, { eager: false })}
    <button class="menu-close" type="button" data-menu-close>${icon('close')}<span class="sr-only">Close menu</span></button>
  </div>
  <nav class="menu-links" aria-label="Main">${links}
  </nav>
  <div class="menu-foot">
    <a class="btn btn--donate btn--large" ${donateLinkAttrs(content)}><span class="btn-label">${icon('heart')}Donate now</span></a>
    <div class="menu-contact">
      ${has(contact.phone) ? `<a href="${telHref(contact.phone)}">${icon('phone')}${esc(contact.phone)}</a>` : ''}
      ${has(contact.whatsapp) ? `<a href="${whatsappHref(contact.whatsapp)}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>` : ''}
      ${has(contact.email) ? `<a href="mailto:${esc(contact.email)}">${icon('mail')}${esc(contact.email)}</a>` : ''}
    </div>
  </div>
</div>`;
}

/* ---- Mobile donate bar -------------------------------------------------- */
function donateBar(content) {
  return `
<aside class="donate-bar on-dark" data-donate-bar aria-label="Quick donate">
  <div class="donate-bar-row">
    <button class="donate-bar-toggle" type="button" data-donate-bar-toggle aria-expanded="false" aria-controls="donate-bar-panel">
      Quick donate <span class="chev">${icon('chevron')}</span>
    </button>
    <a class="btn btn--donate btn--small" ${donateLinkAttrs(content)}><span class="btn-label">${icon('heart')}Donate</span></a>
  </div>
  <div class="donate-bar-panel" id="donate-bar-panel">
    <div>${quickDonate(content, { id: 'bar', compact: true })}</div>
  </div>
</aside>`;
}

/* ---- Footer ------------------------------------------------------------- */
function footer(content) {
  const { site, contact, social, footerLinks, newsletter } = content;

  const linkList = (items) => items.map((item) => {
    const href = real(item.href);
    return `<li><a href="${esc(href ?? '#')}">${esc(item.label)}</a>${has(item.href) ? '' : ` ${show({ todo: item.href.todo })}`}</li>`;
  }).join('');

  const networks = [
    ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'],
    ['youtube', 'YouTube'], ['x', 'X'],
  ];
  const socialLinks = networks.filter(([key]) => has(social[key])).map(([key, label]) => `
        <a href="${esc(social[key])}" target="_blank" rel="noopener" aria-label="${label}">${icon(key)}</a>`).join('');
  const missingSocial = networks.some(([key]) => social[key] !== '' && !has(social[key]));

  const contactRows = [
    has(contact.phone) ? `<a href="${telHref(contact.phone)}">${icon('phone')}${esc(contact.phone)}</a>` : `<span>${icon('phone')}${show(contact.phone)}</span>`,
    has(contact.whatsapp) ? `<a href="${whatsappHref(contact.whatsapp)}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp us</a>` : `<span>${icon('whatsapp')}${show(contact.whatsapp)}</span>`,
    has(contact.email) ? `<a href="mailto:${esc(contact.email)}">${icon('mail')}${esc(contact.email)}</a>` : `<span>${icon('mail')}${show(contact.email)}</span>`,
    `<span>${icon('pin')}${show(contact.address)}</span>`,
  ].join('');

  const newsletterAction = has(newsletter.action) ? esc(newsletter.action) : '';
  const year = new Date().getFullYear();

  return `
<footer class="footer on-night">
  <div class="shell">
    <div class="footer-cta">
      <h2 data-reveal="lines">Every act of giving is a seed that <em>grows</em>.</h2>
      <form class="newsletter" ${newsletterAction ? `action="${newsletterAction}" method="post"` : 'action="/contact" method="get"'} target="_blank" data-reveal="text">
        <label class="small" for="newsletter-email">News from the field, once a month. No spam, ever.</label>
        <div class="newsletter-row">
          <input class="input" id="newsletter-email" type="email" name="EMAIL" autocomplete="email" placeholder="Your email address" required>
          <button class="btn btn--donate" type="submit">Subscribe</button>
        </div>
        ${newsletterAction ? '' : `<p class="micro">${show(newsletter.action)}</p>`}
        ${has(social.whatsappCommunity) ? `<a class="link-arrow" href="${esc(social.whatsappCommunity)}" target="_blank" rel="noopener">${icon('whatsapp')}Join our WhatsApp community</a>` : `<p class="micro">${icon('whatsapp')} WhatsApp community: ${show(social.whatsappCommunity)}</p>`}
      </form>
    </div>

    <div class="footer-grid">
      <div class="footer-brand">
        ${brand(content, { eager: false })}
        <p>${esc(site.tagline)}. A UK Muslim charity delivering Sadaqah and Zakat to the people who need it most.</p>
        <div class="socials">${socialLinks}</div>
        ${missingSocial ? `<p class="micro">Social links: ${show({ todo: 'Social media links' })}</p>` : ''}
      </div>
      <div>
        <h3>Give</h3>
        <ul class="footer-links">${linkList(footerLinks.give)}</ul>
      </div>
      <div>
        <h3>The charity</h3>
        <ul class="footer-links">${linkList(footerLinks.charity)}</ul>
      </div>
      <div>
        <h3>Contact</h3>
        <div class="footer-contact">${contactRows}</div>
      </div>
    </div>

    <div class="footer-base">
      <p>© ${year} ${esc(site.legalName)}. Registered charity in ${esc(site.registeredIn)}, no. ${show(site.charityNumber)}</p>
      <ul class="footer-legal">${linkList(footerLinks.legal)}</ul>
    </div>
  </div>
</footer>`;
}

/* ---- Settings handed to site.js ------------------------------------------
   The quick-donate forms run in the browser, so they need the donation link
   pattern and the appeals list. Only what they need, nothing else. */
function configJson(content) {
  const { donate, appeals } = content;
  const data = {
    donate: {
      link: has(donate.link) ? donate.link : null,
      frequencyValues: donate.frequencyValues,
      symbol: donate.symbol,
      defaultAppeal: donate.defaultAppeal,
    },
    appeals: appeals.map((a) => ({ slug: a.slug, donateCode: a.donateCode || '', donateLink: a.donateLink || '' })),
  };
  // "</" can't appear inside a <script>, or it would end it early.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/* ---- Structured data -----------------------------------------------------
   Tells Google this is a charity, with its name, logo and contact details —
   only the facts we actually have. */
function structuredData(content, origin) {
  const { site, contact } = content;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: site.name,
    description: site.description,
    ...(origin ? { url: origin, logo: `${origin}/icon-512.png` } : {}),
    ...(has(contact.email) ? { email: contact.email } : {}),
    ...(has(contact.phone) ? { telephone: contact.phone } : {}),
    ...(has(site.charityNumber) ? { identifier: `Registered charity ${site.charityNumber}` } : {}),
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

export { donateHref };
