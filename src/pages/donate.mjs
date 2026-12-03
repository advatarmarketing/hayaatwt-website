/* ==========================================================================
   /donate — the page every Donate button can land on.

   The website doesn't take payments: the form here hands the visitor to
   the charity's donation platform (content.js → donate.link) with the
   amount, how often and the appeal already chosen.

   It also reads the address: /donate?appeal=zakat&frequency=monthly&amount=25
   opens with exactly those chosen (site.js → mountQuickDonate). So does a
   quick-donate form sent without JavaScript.

   Words: content.js → pages.donate.
   ========================================================================== */

import { esc, icon, show, has, real, isTodo, donateLinkAttrs } from '../lib/html.mjs';
import { quickDonate, pageHero, sectionHead } from '../lib/components.mjs';

export default function donate(content) {
  const t = content.pages.donate;
  const p = content.policy;

  const ways = t.ways.map((w) => `
      <article class="way" data-reveal="rise">
        <span class="programme-icon">${icon(w.icon || 'heart')}</span>
        <h3 class="display-4">${esc(w.title)}</h3>
        <p>${esc(w.text)}</p>
        <p class="way-actions">
          <a class="btn btn--donate btn--small" ${donateLinkAttrs(content, { appeal: w.appeal, frequency: w.monthly ? 'monthly' : 'once' })}><span class="btn-label">${icon('heart')}${w.monthly ? 'Give monthly' : `Give ${esc(w.title)}`}</span></a>
          ${w.link ? `<a class="link-arrow" href="${esc(w.link.href)}">${esc(w.link.label)} ${icon('arrow')}</a>` : ''}
        </p>
      </article>`).join('');

  return {
    path: '/donate',
    title: t.seo.title,
    description: t.seo.description,
    tone: 'over',
    body: `
${pageHero({ label: t.label, heading: t.heading, text: t.text, compact: true })}

<section class="section donate-page" aria-labelledby="donate-form-heading">
  <div class="shell donate-layout">
    <div class="donate-card">
      <h2 class="display-3" id="donate-form-heading">${esc(t.formHeading)}</h2>
      ${quickDonate(content, { id: 'page' }).replace('data-quick-donate', 'data-quick-donate data-from-query')}
      <p class="micro give-secure">${icon('shield')}${esc(t.secure)}</p>
      ${has(content.donate.link) ? '' : `<p class="micro">${show(content.donate.link)}</p>`}
    </div>

    <aside class="donate-aside">
      <div class="donate-promise on-night">
        <span class="label">Our promise</span>
        <p class="display-4">${esc(p.headline)}</p>
        <ul class="policy-points">
          ${p.points.map((point) => `<li>${icon('check')}<span>${esc(point)}</span></li>`).join('')}
        </ul>
        <a class="link-arrow" href="/about#policy">Read our donation policy ${icon('arrow')}</a>
        ${has(p.confirmed) ? '' : `<p class="micro">${show(p.confirmed)}</p>`}
      </div>

      ${real(content.donate.giftAid) ? `
      <div class="donate-note">
        <h3 class="display-4">${icon('leaf')} Gift Aid</h3>
        <p>If you pay UK income tax, Gift Aid lets us claim 25p from HMRC for every £1 you give, at no cost to you. Tick the Gift Aid box at checkout.</p>
        ${isTodo(content.donate.giftAid) ? `<p class="micro">${show(content.donate.giftAid, { asExample: false })}</p>` : ''}
      </div>` : ''}

      <div class="donate-note">
        <h3 class="display-4">${esc(t.bankHeading)}</h3>
        ${isTodo(t.bank)
          ? `<p>${show(t.bank, { asExample: false })}</p>`
          : `<p class="bank">${esc(t.bank).replace(/\n/g, '<br>')}</p>`}
      </div>
    </aside>
  </div>
</section>

<section class="section ways on-mint has-pattern" aria-labelledby="ways-heading">
  <div class="shell">
    ${sectionHead({ heading: t.waysHeading, id: 'ways-heading' })}
    <div class="ways-grid">${ways}
    </div>
  </div>
</section>`,
  };
}
