/* ==========================================================================
   /contact — the contact form, WhatsApp, the details, and a map.

   Words: content.js → pages.contact. Details: content.js → contact.
   The form sends to content.js → forms.contact.
   ========================================================================== */

import { esc, icon, show, has, telHref, whatsappHref } from '../lib/html.mjs';
import { pageHero, formAttrs } from '../lib/components.mjs';

export default function contactPage(content) {
  const t = content.pages.contact;
  const c = content.contact;

  const detail = (iconName, label, value, href = '') => `
        <div class="detail">
          <span class="detail-icon">${icon(iconName)}</span>
          <div>
            <p class="detail-label">${esc(label)}</p>
            <p class="detail-value">${has(value)
              ? (href ? `<a href="${esc(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(value)}</a>` : esc(value))
              : show(value)}</p>
          </div>
        </div>`;

  const map = has(c.mapEmbed)
    ? `<iframe class="map-frame" src="${esc(c.mapEmbed)}" title="Map showing where to find ${esc(content.site.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`
    : `<div class="map-placeholder">${icon('pin')}<p>${show(c.mapEmbed)}</p></div>`;

  return {
    path: '/contact',
    title: t.seo.title,
    description: t.seo.description,
    tone: 'over',
    body: `
${pageHero({ label: t.label, heading: t.heading, text: t.text })}

<section class="section contact-page" aria-label="Get in touch">
  <div class="shell contact-layout">
    <div class="contact-details">
      <div class="whatsapp-card on-night" data-reveal="rise">
        <span class="whatsapp-icon">${icon('whatsapp')}</span>
        <h2 class="display-4">${esc(t.whatsappHeading)}</h2>
        <p>${esc(t.whatsappText)}</p>
        ${has(c.whatsapp)
          ? `<a class="btn btn--donate" href="${whatsappHref(c.whatsapp, t.whatsappMessage)}" target="_blank" rel="noopener"><span class="btn-label">${icon('whatsapp')}Message us on WhatsApp</span></a>`
          : `<p class="micro">${show(c.whatsapp)}</p>`}
      </div>
      <div class="details" data-reveal="text">
        ${detail('phone', 'Phone', c.phone, has(c.phone) ? telHref(c.phone) : '')}
        ${detail('mail', 'Email', c.email, has(c.email) ? `mailto:${c.email}` : '')}
        ${detail('pin', 'Address', c.address)}
        ${detail('clock', 'Opening hours', c.hours)}
      </div>
    </div>

    <form class="form-card" ${formAttrs(content.forms.contact)}>
      <h2 class="display-3">${esc(t.formHeading)}</h2>
      <div class="form-grid">
        <label class="field"><span class="field-label">Your name</span><input class="input" name="name" autocomplete="name" required></label>
        <label class="field"><span class="field-label">Email</span><input class="input" type="email" name="email" autocomplete="email" required></label>
        <label class="field"><span class="field-label">Phone <span class="optional">(optional)</span></span><input class="input" type="tel" name="phone" autocomplete="tel"></label>
        <label class="field"><span class="field-label">What's it about?</span>
          <select class="select" name="subject">${t.subjects.map((s) => `<option>${esc(s)}</option>`).join('')}</select>
        </label>
      </div>
      <label class="field"><span class="field-label">Your message</span><textarea class="input textarea" name="message" rows="6" required></textarea></label>
      <p class="micro">${esc(t.privacy)}</p>
      <button class="btn btn--donate btn--large" type="submit"><span class="btn-label">${icon('send')}Send message</span></button>
      ${has(content.forms.contact) ? '' : `<p class="micro">${show(content.forms.contact)}</p>`}
    </form>
  </div>
</section>

<section class="section section--tight map-section" aria-labelledby="map-heading">
  <div class="shell">
    <h2 class="display-3" id="map-heading" data-reveal="lines">${esc(t.mapHeading)}</h2>
    <div class="map" data-reveal="rise">${map}</div>
  </div>
</section>`,
  };
}
