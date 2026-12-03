/* ==========================================================================
   /about — who we are, our story, our values, the 100% donation policy
   (#policy), where we work (#where), the team, and registration.

   Words: content.js → pages.about, plus policy, countries, team and site.
   ========================================================================== */

import { esc, rich, icon, img, show, has, isTodo, thread } from '../lib/html.mjs';
import { pageHero, preloadImage, sectionHead } from '../lib/components.mjs';
import { policy, where } from './home.mjs';

export default function about(content) {
  const t = content.pages.about;
  const { site } = content;
  const heroImage = content.home.about.image;
  const story = isTodo(t.story) ? null : [].concat(t.story);

  const team = content.team.length ? `
<section class="section team" aria-labelledby="team-heading">
  <div class="shell">
    ${sectionHead({ label: t.teamLabel, heading: t.teamHeading, id: 'team-heading' })}
    <div class="team-grid">
      ${content.team.map((person) => `
      <figure class="person" data-reveal="rise">
        ${person.image ? `<div class="person-photo">${img(person.image, { sizes: '(max-width: 700px) 50vw, 25vw' })}</div>` : ''}
        <figcaption><span class="display-4">${esc(person.name)}</span><span class="micro">${esc(person.role)}</span></figcaption>
      </figure>`).join('')}
    </div>
  </div>
</section>` : '';

  return {
    path: '/about',
    title: t.seo.title,
    description: t.seo.description,
    tone: 'over',
    preload: preloadImage(heroImage),
    body: `
${pageHero({ label: t.label, heading: t.heading, text: t.text, image: heroImage })}

<section class="section section--air about-intro" aria-label="Who we are">
  <div class="shell">
    <p class="about-statement about-statement--wide" data-reveal="text">${esc(content.home.about.statement)}</p>
  </div>
</section>

<section class="section story-section on-mint has-pattern" aria-labelledby="story-heading">
  <div class="shell split-layout">
    ${sectionHead({ label: t.storyLabel, heading: t.storyHeading, id: 'story-heading' })}
    <div class="prose">
      ${story
        ? story.map((p) => `<p data-reveal="text">${esc(p)}</p>`).join('\n      ')
        : `<p>${show(t.story, { asExample: false })}</p>`}
    </div>
  </div>
</section>

<section class="section values" aria-labelledby="values-heading">
  <div class="shell">
    ${sectionHead({ label: t.valuesLabel, heading: t.valuesHeading, id: 'values-heading', center: true })}
    <div class="values-grid">
      ${t.values.map((value, i) => `
      <article class="value" data-reveal="rise">
        <span class="value-star" aria-hidden="true">${icon('star8')}</span>
        <h3 class="display-3">${esc(value.title)}</h3>
        <p>${esc(value.text)}</p>
      </article>`).join('')}
    </div>
  </div>
</section>

${policy(content, { id: 'policy' })}

<section class="section policy-detail" aria-label="How our running costs are paid">
  <div class="shell split-layout">
    <h2 class="display-3" data-reveal="lines">${rich('How our running costs are *paid*.')}</h2>
    <div class="prose">
      <p data-reveal="text">${show(content.policy.howCostsArePaid, { asExample: false })}</p>
    </div>
  </div>
</section>

${thread()}
${where(content, { id: 'where' })}
${team}

<section class="section registration on-mint" aria-labelledby="registration-heading">
  <div class="shell registration-inner">
    <span class="registration-icon">${icon('shield')}</span>
    <div>
      <h2 class="display-4" id="registration-heading">${esc(t.registrationHeading)}</h2>
      <p>${esc(site.legalName)} is a registered charity in ${esc(site.registeredIn)}, number ${show(site.charityNumber)}.
      ${has(site.charityNumber) ? ` You can look us up on the <a href="https://register-of-charities.charitycommission.gov.uk/charity-search" target="_blank" rel="noopener">Charity Commission's register</a>.` : ''}</p>
    </div>
    <a class="btn" href="/contact">Contact us ${icon('arrow')}</a>
  </div>
</section>`,
  };
}
