/* ==========================================================================
   /get-involved — volunteer (#volunteer), fundraise (#fundraise) and
   events (#events).

   Words: content.js → pages.involved. Events: content.js → events.
   The volunteer form sends to content.js → forms.volunteer.
   ========================================================================== */

import { esc, icon, img, show, has, real } from '../lib/html.mjs';
import { pageHero, preloadImage, sectionHead, formAttrs } from '../lib/components.mjs';
import { formatDate } from './home.mjs';

export default function getInvolved(content) {
  const t = content.pages.involved;
  const v = t.volunteer;
  const f = t.fundraise;
  const e = t.events;
  const heroImage = content.home.involved.cards[0]?.image;
  const today = new Date().toISOString().slice(0, 10);
  const events = content.events.filter((ev) => ev.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const community = content.social.whatsappCommunity;

  const eventCards = events.map((ev) => `
      <article class="update-card" data-reveal="rise">
        ${ev.image ? `<div class="update-card-media zoom">${img(ev.image, { sizes: '(max-width: 860px) 100vw, 33vw' })}</div>` : ''}
        <p class="update-meta">${icon('calendar')}${formatDate(ev.date)}${ev.time ? ` · ${esc(ev.time)}` : ''}${ev.place ? ` · ${esc(ev.place)}` : ''}</p>
        <h3 class="display-4">${ev.link ? `<a href="${esc(ev.link)}">${esc(ev.title)}</a>` : esc(ev.title)}</h3>
        ${ev.text ? `<p>${esc(ev.text)}</p>` : ''}
      </article>`).join('');

  const roleBoxes = v.roles.map((role, i) => `
            <label class="check"><input type="checkbox" name="interests" value="${esc(role)}"><span>${esc(role)}</span></label>`).join('');

  return {
    path: '/get-involved',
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
      <a class="btn btn--ghost is-light" href="#volunteer">${esc(v.label)}</a>
      <a class="btn btn--ghost is-light" href="#fundraise">${esc(f.label)}</a>
      <a class="btn btn--ghost is-light" href="#events">${esc(e.label)}</a>
    </p>`,
})}

<section class="section volunteer" id="volunteer" aria-labelledby="volunteer-heading">
  <div class="shell split-layout">
    <div>
      ${sectionHead({ label: v.label, heading: v.heading, text: v.text, id: 'volunteer-heading' })}
      <ul class="tick-list">
        ${v.roles.map((role) => `<li data-reveal="text">${icon('check')}<span>${esc(role)}</span></li>`).join('')}
      </ul>
    </div>

    <form class="form-card" ${formAttrs(content.forms.volunteer)}>
      <h3 class="display-4">${esc(v.formHeading)}</h3>
      <div class="form-grid">
        <label class="field"><span class="field-label">Your name</span><input class="input" name="name" autocomplete="name" required></label>
        <label class="field"><span class="field-label">Email</span><input class="input" type="email" name="email" autocomplete="email" required></label>
        <label class="field"><span class="field-label">Phone <span class="optional">(optional)</span></span><input class="input" type="tel" name="phone" autocomplete="tel"></label>
        <label class="field"><span class="field-label">Town or city</span><input class="input" name="town" autocomplete="address-level2"></label>
      </div>
      <fieldset class="field">
        <legend class="field-label">I'd like to help with</legend>
        <div class="checks">${roleBoxes}
        </div>
      </fieldset>
      <label class="field"><span class="field-label">Anything else? <span class="optional">(optional)</span></span><textarea class="input textarea" name="message" rows="4"></textarea></label>
      <label class="check"><input type="checkbox" name="consent" value="yes" required><span>I'm happy for Hayaat to contact me about volunteering.</span></label>
      <button class="btn btn--donate btn--large" type="submit"><span class="btn-label">${icon('send')}Send</span></button>
      ${has(content.forms.volunteer) ? '' : `<p class="micro">${show(content.forms.volunteer)}</p>`}
    </form>
  </div>
</section>

<section class="section fundraise on-mint has-pattern" id="fundraise" aria-labelledby="fundraise-heading">
  <div class="shell">
    ${sectionHead({ label: f.label, heading: f.heading, text: f.text, id: 'fundraise-heading' })}
    <div class="ideas-grid">
      ${f.ideas.map((idea) => `
      <article class="idea" data-reveal="rise">
        <h3 class="display-4">${esc(idea.title)}</h3>
        <p>${esc(idea.text)}</p>
      </article>`).join('')}
    </div>
    <ol class="steps">
      ${f.steps.map((step, i) => `
      <li class="step" data-reveal="text">
        <span class="step-number">${i + 1}</span>
        <h3 class="display-4">${esc(step.title)}</h3>
        <p>${esc(step.text)}</p>
      </li>`).join('')}
    </ol>
    <p class="fundraise-cta" data-reveal="text">
      ${has(f.link)
        ? `<a class="btn btn--donate btn--large" href="${esc(f.link)}" target="_blank" rel="noopener"><span class="btn-label">${icon('heart')}${esc(f.linkLabel)}</span></a>`
        : `<span class="btn btn--donate btn--large is-disabled" aria-disabled="true"><span class="btn-label">${icon('heart')}${esc(f.linkLabel)}</span></span> ${show(f.link)}`}
      <a class="link-arrow" href="/contact">Need a hand? Talk to us ${icon('arrow')}</a>
    </p>
  </div>
</section>

<section class="section events" id="events" aria-labelledby="events-heading">
  <div class="shell">
    ${sectionHead({ label: e.label, heading: e.heading, id: 'events-heading' })}
    ${eventCards
      ? `<div class="update-grid">${eventCards}</div>`
      : `<div class="empty-note" data-reveal="text">
      <p class="lead">${esc(e.empty)}</p>
      ${has(community)
        ? `<a class="btn" href="${esc(community)}" target="_blank" rel="noopener">${icon('whatsapp')}Join the WhatsApp community</a>`
        : `<p class="micro">${icon('whatsapp')} WhatsApp community: ${show(community)}</p>`}
    </div>`}
  </div>
</section>`,
  };
}
