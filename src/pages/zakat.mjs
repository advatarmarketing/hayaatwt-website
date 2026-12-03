/* ==========================================================================
   /zakat — what Zakat is, today's nisab, and the calculator.

   The words are in content.js → pages.zakat. The NUMBERS (2.5%, the gold
   and silver weights, today's prices, which standard) are in
   content.js → zakat, and the prices need updating by hand — see the note
   there.

   The calculator itself runs in the visitor's browser (site.js →
   mountZakat). Nothing they type is sent anywhere.
   ========================================================================== */

import { esc, rich, icon, show, isTodo, real, money, thread } from '../lib/html.mjs';
import { appealCard, pageHero, preloadImage, sectionHead } from '../lib/components.mjs';

const round2 = (n) => Math.round(n * 100) / 100;
/* £642.98, £8,310.60, £500 — pence shown only when there are any. */
const pounds = (n, symbol) => `${symbol}${n.toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export default function zakat(content) {
  const t = content.pages.zakat;
  const z = content.zakat;
  const symbol = content.donate.symbol;
  const goldPrice = Number(real(z.gold.pricePerGram) ?? 0);
  const silverPrice = Number(real(z.silver.pricePerGram) ?? 0);
  const standard = real(z.standard) === 'gold' ? 'gold' : 'silver';
  const nisab = {
    gold: round2(z.gold.grams * goldPrice),
    silver: round2(z.silver.grams * silverPrice),
  };
  const pricesAreExamples = isTodo(z.gold.pricePerGram) || isTodo(z.silver.pricePerGram);
  const zakatAppeal = content.appeals.find((a) => a.slug === z.appeal);
  const eligible = content.appeals.filter((a) => a.zakatEligible && a.slug !== z.appeal).slice(0, 3);
  const c = t.calculator;
  const heroImage = zakatAppeal?.image;

  /* ---- The nisab panel --------------------------------------------------- */
  const nisabCard = (metal, grams, price) => `
      <div class="nisab-card${metal === standard ? ' is-used' : ''}">
        <p class="nisab-metal">${metal === 'gold' ? 'Gold' : 'Silver'} standard${metal === standard ? ' <span class="tag">Used here</span>' : ''}</p>
        <p class="nisab-value">${pounds(nisab[metal], symbol)}</p>
        <p class="micro">${grams}g at ${symbol}${price}/g</p>
      </div>`;

  /* ---- One money field (gold and silver also take a weight in grams) ------ */
  const field = (item, group) => {
    const id = `zk-${item.key}`;
    const grams = item.grams ? `
          <label class="zk-grams">
            <span>or weight</span>
            <input class="input" type="number" inputmode="decimal" min="0" step="any" data-zk-grams="${esc(item.grams)}" data-zk-for="${id}" aria-label="${esc(item.label)} in grams">
            <span aria-hidden="true">g</span>
          </label>` : '';
    return `
        <div class="zk-field">
          <label class="field-label" for="${id}">${esc(item.label)}</label>
          ${item.hint ? `<p class="micro" id="${id}-hint">${esc(item.hint)}</p>` : ''}
          <div class="zk-inputs">
            <span class="zk-money">
              <span aria-hidden="true">${esc(symbol)}</span>
              <input class="input" id="${id}" type="number" inputmode="decimal" min="0" step="any" placeholder="0" data-zk="${group}"${item.hint ? ` aria-describedby="${id}-hint"` : ''}>
            </span>${grams}
          </div>
        </div>`;
  };

  const faqs = t.faqs
    .filter((f) => !f.needsGiftAid || real(content.donate.giftAid))
    .map((f) => `
      <details class="faq" data-reveal="text">
        <summary><span>${esc(f.q)}</span>${icon('plus')}</summary>
        <p>${esc(f.a)}</p>
      </details>`).join('');

  return {
    path: '/zakat',
    title: t.seo.title,
    description: t.seo.description,
    tone: 'over',
    preload: preloadImage(heroImage),
    body: `
${pageHero({
  label: t.label,
  heading: t.heading,
  text: t.text,
  image: heroImage,
  extra: `<p class="page-hero-actions">
      <a class="btn btn--donate btn--large" href="#calculator" data-magnetic><span class="btn-label">${icon('shield')}Calculate my Zakat</span></a>
    </p>`,
})}

<section class="section zakat-basics" aria-label="Zakat explained">
  <div class="shell">
    <div class="basics-grid">
      ${t.basics.map((b, i) => `
      <article class="basic" data-reveal="rise">
        <span class="basic-number">${String(i + 1).padStart(2, '0')}</span>
        <h2 class="display-4">${esc(b.title)}</h2>
        <p>${esc(b.text)}</p>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="section zakat-calc on-mint has-pattern" id="calculator" aria-labelledby="calc-heading">
  <div class="shell calc-layout">
    <div class="calc-intro">
      ${sectionHead({ label: c.label, heading: c.heading, text: c.text, id: 'calc-heading' })}
      <div class="nisab" data-reveal="text">
        <h3 class="display-4">Today's nisab</h3>
        <div class="nisab-cards">
          ${nisabCard('silver', z.silver.grams, silverPrice)}
          ${nisabCard('gold', z.gold.grams, goldPrice)}
        </div>
        <p class="micro">Prices last checked: ${show(z.updated)}${pricesAreExamples ? ` &nbsp;${show({ todo: 'Real gold and silver prices per gram (content.js → zakat)' }, { label: 'Example prices' })}` : ''}</p>
        ${isTodo(z.standard) ? `<p class="micro">${show(z.standard, { asExample: false })}</p>` : ''}
      </div>
    </div>

    <form class="calc" data-zakat
          data-rate="${z.rate}" data-standard="${standard}"
          data-gold-price="${goldPrice}" data-silver-price="${silverPrice}"
          data-nisab-gold="${nisab.gold}" data-nisab-silver="${nisab.silver}"
          data-symbol="${esc(symbol)}" data-appeal="${esc(z.appeal)}"
          novalidate>
      <fieldset class="calc-group">
        <legend class="display-4">${esc(c.assetsHeading)}</legend>
        ${c.assets.map((item) => field(item, 'asset')).join('')}
      </fieldset>
      <fieldset class="calc-group">
        <legend class="display-4">${esc(c.liabilitiesHeading)}</legend>
        ${c.liabilities.map((item) => field(item, 'debt')).join('')}
      </fieldset>

      <div class="calc-result on-night" aria-labelledby="result-heading">
        <h3 class="label" id="result-heading">${esc(c.resultHeading)}</h3>
        <dl class="calc-sums">
          <div><dt>What you own</dt><dd data-zk-out="assets">${symbol}0</dd></div>
          <div><dt>Less what you owe now</dt><dd data-zk-out="debts">${symbol}0</dd></div>
          <div><dt>Your zakatable wealth</dt><dd data-zk-out="net">${symbol}0</dd></div>
          <div><dt>Nisab (${standard})</dt><dd>${pounds(nisab[standard], symbol)}</dd></div>
        </dl>
        <p class="calc-due"><span class="calc-due-amount" data-zk-out="due">${symbol}0</span><span class="calc-due-label">Zakat due</span></p>
        <p class="calc-message" data-zk-out="message" aria-live="polite">Enter your figures above.</p>
        <div class="calc-actions" data-zk-actions hidden>
          <a class="btn btn--donate btn--large" href="/donate?appeal=${esc(z.appeal)}" data-zk-pay="once" data-magnetic><span class="btn-label">${icon('heart')}<span data-zk-pay-label>${esc(c.cta)}</span></span></a>
          <a class="btn btn--ghost" href="/donate?appeal=${esc(z.appeal)}&amp;frequency=monthly" data-zk-pay="monthly"><span data-zk-monthly-label>Pay monthly instead</span></a>
        </div>
        <noscript><p class="micro">The calculator needs JavaScript. By hand: add up what you own, take away what you owe now, and if the result is above the nisab, your Zakat is 2.5% of it.</p></noscript>
      </div>
      <p class="micro calc-disclaimer">${esc(c.disclaimer)}</p>
    </form>
  </div>
</section>

<section class="section zakat-recipients" aria-labelledby="recipients-heading">
  <div class="shell recipients-layout">
    ${sectionHead({ label: 'Surah at-Tawbah 9:60', heading: t.recipientsHeading, id: 'recipients-heading' })}
    <ol class="recipients">
      ${t.recipients.map((r) => `<li data-reveal="text"><span class="recipient-star" aria-hidden="true">${icon('star8')}</span>${esc(r)}</li>`).join('')}
    </ol>
  </div>
</section>

${thread()}

<section class="section zakat-faqs" aria-labelledby="faq-heading">
  <div class="shell faq-layout">
    ${sectionHead({ label: 'Questions', heading: 'Zakat, *answered*.', id: 'faq-heading' })}
    <div class="faqs">${faqs}</div>
  </div>
</section>

${eligible.length ? `
<section class="section appeals on-mint" aria-labelledby="zakat-appeals-heading">
  <div class="shell">
    ${sectionHead({ label: 'Zakat eligible', heading: 'Appeals that can take your *Zakat*.', id: 'zakat-appeals-heading' })}
    <div class="appeal-grid">${eligible.map((a) => appealCard(content, a)).join('')}</div>
  </div>
</section>` : ''}`,
  };
}
