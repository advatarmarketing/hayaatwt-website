/* ==========================================================================
   /foundations — THE STYLE GUIDE.

   Not a page for the public (it's hidden from Google). It shows every
   colour, every type size, every button and every kind of motion, working,
   in one place — so you can check the building blocks before they're used
   on the real pages, and so anyone working on the site later can see what
   exists before making something new.
   ========================================================================== */

import { esc, icon, img, show, thread } from '../lib/html.mjs';
import { quickDonate } from '../lib/components.mjs';

const SWATCHES = [
  { name: 'Hayaat Green', token: '--green', hex: '#44D62C', ink: '#14400D', note: 'Donate buttons, accents on dark. Never white text on it (1.96:1).' },
  { name: 'Forest', token: '--forest', hex: '#14400D', ink: '#F8F4EA', note: 'Big fills, footer, washes over photos. Cream text 10.8:1.' },
  { name: 'Night', token: '--night', hex: '#0A2407', ink: '#44D62C', note: 'The deepest ground. Green on it 8.6:1.' },
  { name: 'Leaf', token: '--leaf', hex: '#1F7A1A', ink: '#FFFFFF', note: 'Green text and links on cream: 5.0:1.' },
  { name: 'Mint', token: '--mint', hex: '#E9F7E4', ink: '#14400D', note: 'Pale panels that step forward.' },
  { name: 'Cream', token: '--cream', hex: '#F8F4EA', ink: '#121A12', note: 'The page. Ink on it 16.2:1.' },
  { name: 'Gold', token: '--gold', hex: '#C9A24A', ink: '#0A2407', note: 'Decoration: rules, pattern, icons. 4.95:1 on forest.' },
  { name: 'Gold text', token: '--gold-text', hex: '#86661C', ink: '#F8F4EA', note: 'Gold small text on cream: 4.86:1.' },
  { name: 'Ink', token: '--ink', hex: '#121A12', ink: '#F8F4EA', note: 'Body text.' },
];

const GRADIENTS = [
  ['Hero wash', 'var(--grad-hero), var(--forest)'],
  ['Forest', 'var(--grad-forest)'],
  ['Glow', 'var(--grad-glow), var(--night)'],
  ['Light', 'var(--grad-light)'],
];

export default function foundations(content) {
  const swatches = SWATCHES.map((s) => `
      <div class="swatch" data-reveal="rise">
        <div class="swatch-chip" style="background:${s.hex};color:${s.ink}">${esc(s.name)}</div>
        <div class="swatch-body"><strong>${s.hex}</strong><code>${s.token}</code><span>${esc(s.note)}</span></div>
      </div>`).join('');

  const gradients = GRADIENTS.map(([name, bg]) => `
      <div class="swatch" data-reveal="rise">
        <div class="swatch-chip" style="background:${bg};color:${name === 'Light' ? 'var(--forest)' : 'var(--on-dark)'}">${name}</div>
      </div>`).join('');

  const cards = content.appeals.slice(0, 3).map((a) => `
      <article class="fd-card zoom-host" data-reveal="rise">
        <div class="zoom">${img(a.image, { sizes: '(max-width: 760px) 100vw, 33vw' })}</div>
        <div class="fd-card-body">
          <span class="label label--plain">${esc(a.kicker)}</span>
          <h3 class="display-4">${esc(a.title)}</h3>
          <p class="small">${esc(a.summary)}</p>
        </div>
      </article>`).join('');

  const storyImages = [content.appeals[0].image, content.appeals[1].image, content.appeals[2].image];

  return {
    path: '/foundations',
    title: 'Foundations',
    description: 'The design system for the Hayaat Welfare Trust website.',
    noindex: true,
    body: `
<section class="shell fd-hero has-pattern">
  <span class="label" data-reveal="text">Stage 1 · Foundations</span>
  <h1 class="display-1" data-reveal="lines">The building blocks of <em>Hayaat</em>, before they become a website.</h1>
  <p class="lead" data-reveal="text">Every colour, typeface, button and movement the site is made of, working, on one page. Scroll slowly: each section shows one kind of motion.</p>
</section>

<section class="shell fd-section" aria-labelledby="fd-colour">
  <header>
    <span class="label">Colour</span>
    <h2 class="display-3" id="fd-colour" data-reveal="lines">Two greens from the logo, and a warm gold to sit beside them.</h2>
    <p data-reveal="text">The bright green is the hands in the logo; the deep green is the leaves. Every pairing below was measured for contrast. Cards rise in one after another: that is <code>data-reveal="rise"</code> with the stagger.</p>
  </header>
  <div class="fd-grid">${swatches}</div>
  <div class="fd-grid" style="margin-top:var(--space-1)">${gradients}</div>
</section>

<section class="shell fd-section" aria-labelledby="fd-type">
  <header>
    <span class="label">Type</span>
    <h2 class="display-3" id="fd-type" data-reveal="lines">Fraunces for feeling, Manrope for clarity.</h2>
  </header>
  <div class="fd-type">
    <div class="fd-type-row" data-reveal="text"><span class="micro">display-1 · hero</span><p class="display-1" style="font-family:var(--font-display)">Be their <em>warmth</em></p></div>
    <div class="fd-type-row" data-reveal="text"><span class="micro">display-2 · sections</span><p class="display-2" style="font-family:var(--font-display)">Sadaqah that never ends</p></div>
    <div class="fd-type-row" data-reveal="text"><span class="micro">display-3</span><p class="display-3" style="font-family:var(--font-display)">Where we work</p></div>
    <div class="fd-type-row" data-reveal="text"><span class="micro">display-4 · cards</span><p class="display-4" style="font-family:var(--font-display)">Fuel for Lebanon</p></div>
    <div class="fd-type-row" data-reveal="text"><span class="micro">lead</span><p class="lead">When the rains reach the tents, a blanket is shelter and a heater is survival.</p></div>
    <div class="fd-type-row" data-reveal="text"><span class="micro">body · 17px</span><p>Your Sadaqah puts warmth into their hands: blankets, winter clothing, fuel and heaters, delivered by our own team on the ground.</p></div>
    <div class="fd-type-row" data-reveal="text"><span class="micro">label</span><p><span class="label">Emergency appeal</span></p></div>
    <div class="fd-type-row" data-reveal="text"><span class="micro">arabic</span><p class="arabic display-3" lang="ar">حياة</p></div>
  </div>
</section>

<section class="shell fd-section" aria-labelledby="fd-controls">
  <header>
    <span class="label">Buttons and controls</span>
    <h2 class="display-3" id="fd-controls" data-reveal="lines">One green button, and it always means <em>give</em>.</h2>
    <p data-reveal="text">With a mouse, move near the Donate buttons: they lean towards the pointer and settle back. That's the magnetic effect, desktop only.</p>
  </header>
  <div class="fd-demo" data-reveal="rise">
    <div class="fd-row">
      <a class="btn btn--donate btn--large" href="#fd-controls" data-magnetic><span class="btn-label">${icon('heart')}Donate now</span></a>
      <a class="btn" href="#fd-controls">Our appeals ${icon('arrow')}</a>
      <a class="btn btn--ghost" href="#fd-controls">Learn more</a>
      <a class="link-arrow" href="#fd-controls">Read the story ${icon('arrow')}</a>
    </div>
    <div class="fd-row" style="margin-top:var(--space-1)">
      <span class="tag">${icon('check')}Zakat eligible</span>
      <span class="tag tag--emergency">Emergency</span>
      <span class="tag tag--gold">Sadaqah Jariyah</span>
      ${show({ todo: 'Example of a missing item: registered charity number' })}
      ${show({ todo: 'Example value standing in', example: '£5,094' })}
    </div>
  </div>
  <div class="fd-demo on-dark" data-reveal="rise">
    <div class="fd-row">
      <a class="btn btn--donate btn--large" href="#fd-controls" data-magnetic><span class="btn-label">${icon('heart')}Donate now</span></a>
      <a class="btn btn--ghost" href="#fd-controls">Learn more</a>
      <a class="link-arrow" href="#fd-controls">Read the story ${icon('arrow')}</a>
    </div>
  </div>
</section>

<section class="shell fd-section" aria-labelledby="fd-qd">
  <header>
    <span class="label">Quick donate</span>
    <h2 class="display-3" id="fd-qd" data-reveal="lines">Three choices, then the charity's own donation page.</h2>
    <p data-reveal="text">This form sends the amount, how often, and the appeal to the one donation link in <code>content.js</code>. That link hasn't been supplied yet, so pressing Donate says so instead of pretending. On a phone, the same form lives in the bar pinned to the bottom of the screen.</p>
  </header>
  <div class="fd-demo fd-qd" data-reveal="rise">${quickDonate(content, { id: 'fd' })}</div>
</section>

${thread()}

<section class="shell fd-section" aria-labelledby="fd-reveal">
  <header>
    <span class="label">Reveals</span>
    <h2 class="display-3" id="fd-reveal" data-reveal="lines">A picture uncovered, and cards that arrive with <em>weight</em>.</h2>
    <p data-reveal="text">The gold line above drew itself down as you scrolled: Taiba's thread. Below, the picture is uncovered by a panel drawing back while the photo settles. Then three cards rise in turn; hover one and its photo zooms gently.</p>
  </header>
  <figure class="fd-media curtain" data-reveal="curtain">
    ${img(content.appeals[3].image, { sizes: '(max-width: 1360px) 100vw, 1360px' })}
  </figure>
  <div class="fd-cards" style="margin-top:var(--space-2)">${cards}</div>
</section>

<section class="fd-section on-dark has-pattern" style="margin-top:var(--space-3)" aria-labelledby="fd-count">
  <div class="shell">
    <header style="margin-bottom:var(--space-2);display:grid;gap:10px;max-width:64ch">
      <span class="label">Counters</span>
      <h2 class="display-3" id="fd-count" data-reveal="lines">Numbers that count up once, as they're seen.</h2>
      <p class="lead" data-reveal="text">These are DEMO numbers for the style guide only. The real impact figures come from the charity and are all marked "To supply" in content.js.</p>
    </header>
    <div class="fd-stats">
      <div class="fd-stat" data-reveal="text"><span class="count" data-count="12500">12,500</span><p>Demo figure</p></div>
      <div class="fd-stat" data-reveal="text"><span class="count" data-count="7">7</span><p>Demo figure</p></div>
      <div class="fd-stat" data-reveal="text"><span class="count" data-count="340" data-suffix="+">340+</span><p>Demo figure</p></div>
      <div class="fd-stat" data-reveal="text"><span class="count" data-count="2026" data-duration="2400">2,026</span><p>Demo figure</p></div>
    </div>
  </div>
</section>

<section class="shell fd-section" aria-labelledby="fd-parallax">
  <header>
    <span class="label">Parallax</span>
    <h2 class="display-3" id="fd-parallax" data-reveal="lines">Large photographs drift, slowly, against the scroll.</h2>
    <p data-reveal="text">On a desktop the photo below moves a little slower than the page. On a phone it stays still: there, the phone's own scrolling is the better experience.</p>
  </header>
  <figure class="fd-media parallax">
    ${img(content.appeals[1].image, { sizes: '(max-width: 1360px) 100vw, 1360px', attrs: 'data-parallax="0.14"' })}
  </figure>
</section>

<section class="shell fd-section" aria-labelledby="fd-story">
  <header>
    <span class="label">Sticky storytelling</span>
    <h2 class="display-3" id="fd-story" data-reveal="lines">For the emergency appeal: the picture holds while the story moves.</h2>
    <p data-reveal="text">On a desktop, the photo stays in place as the three steps scroll past it, and changes to match each one. On a phone the steps simply stack, each with its own photo.</p>
  </header>
  <div class="story" data-story>
    <div class="story-media" aria-hidden="true">
      ${storyImages.map((image) => img({ ...image, alt: '' }, { sizes: '50vw' })).join('')}
    </div>
    <div class="story-steps">
      ${['The need', 'Our response', 'Your part'].map((step, i) => `
      <div class="story-step" data-story-step>
        <div class="story-step-media">${img(storyImages[i], { sizes: '100vw' })}</div>
        <span class="label">${String(i + 1).padStart(2, '0')} · ${step}</span>
        <h3 class="display-3">${['Winter does not arrive gently in a camp.', 'Our own team delivers by hand.', 'Your Sadaqah is the warmth.'][i]}</h3>
        <p class="lead">${esc(content.appeals[0].story[i] ?? '')}</p>
      </div>`).join('')}
    </div>
  </div>
</section>

<section class="shell fd-section" aria-labelledby="fd-reduced">
  <header>
    <span class="label">Reduced motion</span>
    <h2 class="display-3" id="fd-reduced">If a visitor's device asks for less motion, nothing on this page moves.</h2>
    <p>Everything is simply there from the start: no smooth scrolling, no reveals, no parallax, no counting. To test it on a Mac: System Settings → Accessibility → Display → Reduce motion, then reload.</p>
  </header>
</section>`,
  };
}
