/* ==========================================================================
   Hayaat Welfare Trust — everything that moves, and everything you can press.

   The pages themselves are finished HTML (built from content.js). This file
   only ADDS to them: nothing here is needed to read a page, so if it fails
   to load, the site is still all there.

     1. Small helpers
     2. Motion foundation   who gets motion; Lenis; GSAP; one scroll signal
     3. Reveals             fades, rises, line masks, curtains, rules
     4. Scroll effects      parallax, threads, sticky story, counters
     5. Pointer effects     the magnetic Donate button
     6. Chrome              header, menu, mobile donate bar
     7. Donating            building the donation link, the quick-donate forms
     8. Start

   MOST OF THIS IS PORTED FROM THE TAIBA SITE: the reveal observer and its
   failsafe, the Lenis + GSAP wiring, the scroll signal, the thread, and the
   rule that phones and "reduce motion" get none of the heavy machinery. The
   line masks, curtains, parallax, counters, sticky story and magnetic button
   are new, written in the same way: transform and opacity only, and every
   effect has a "just show it" path.
   ========================================================================== */


/* ======================================================== 1. Helpers ===== */

const $  = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/* Checked live, not once: someone can change the setting without reloading. */
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* A phone or tablet: no hover, and a finger rather than a pointer. */
const isTouch = () =>
  window.matchMedia('(hover: none)').matches || window.matchMedia('(pointer: coarse)').matches;

/* The settings the build wrote into the page (donation link, appeals...). */
const CONFIG = (() => {
  try { return JSON.parse($('#site-config')?.textContent || '{}'); }
  catch { return {}; }
})();

/** A short message at the bottom of the screen. */
function toast(message, ms = 5200) {
  let region = $('.toast-region');
  if (!region) {
    region = Object.assign(document.createElement('div'), { className: 'toast-region' });
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    document.body.append(region);
  }
  const note = Object.assign(document.createElement('div'), { className: 'toast' });
  note.innerHTML = message;
  region.append(note);
  setTimeout(() => note.remove(), ms);
}


/* ============================================ 2. Motion foundation ======= */

/*
  WHO GETS WHAT.

  Everyone (unless they've asked for reduced motion) gets the reveals, the
  line masks, the counters, the threads and the sticky story. They are cheap:
  CSS transitions started by an IntersectionObserver.

  Only a DESKTOP with a mouse also gets Lenis (smooth scrolling), GSAP +
  ScrollTrigger (parallax) and the magnetic button. Exactly Taiba's rule, and
  for the same reasons: a phone's own momentum scrolling is better than
  anything we could add, and the 117 KB of libraries would be downloaded on
  exactly the device that can least afford it. So they are only fetched when
  they'll be used.
*/
const motionAllowed = () => !prefersReducedMotion();
const richMotionAllowed = () => motionAllowed() && !isTouch();

let gsapReady = false;
let lenis = null;
let lenisTick = null;

function loadScript(src) {
  return new Promise((resolve) => {
    const tag = document.createElement('script');
    tag.src = src;
    tag.onload = resolve;
    tag.onerror = () => {
      console.warn(`[motion] ${src} did not load. Motion is reduced; the site still works.`);
      resolve();
    };
    document.head.append(tag);
  });
}

async function loadMotionLibraries() {
  if (!richMotionAllowed()) return;
  await Promise.all([loadScript('/vendor/lenis.min.js'), loadScript('/vendor/gsap.min.js')]);
  await loadScript('/vendor/ScrollTrigger.min.js');   // a GSAP plugin, so it waits for GSAP
  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    gsapReady = true;
  }
}

/*
  Lenis gives the scroll its weight. The wiring is the canonical one, kept
  from Taiba, and the order matters:
    1. ScrollTrigger recalculates whenever Lenis scrolls
    2. Lenis runs on GSAP's clock, so there is ONE animation loop, not two
    3. lag smoothing off, or GSAP skips time after a slow frame and the
       scroll jumps
*/
function mountLenis() {
  if (lenis || !richMotionAllowed() || !window.Lenis) return;
  lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 1 });   // a touch heavier than default: calm
  if (gsapReady) {
    lenis.on('scroll', window.ScrollTrigger.update);
    lenisTick = (time) => lenis.raf(time * 1000);
    window.gsap.ticker.add(lenisTick);
    window.gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (time) => { lenis?.raf(time); if (lenis) lenisTick = requestAnimationFrame(raf); };
    lenisTick = requestAnimationFrame(raf);
  }
  scrollListeners.forEach((fn) => lenis.on('scroll', fn));
}

function destroyLenis() {
  if (!lenis) return;
  if (gsapReady && typeof lenisTick === 'function') window.gsap.ticker.remove(lenisTick);
  else if (typeof lenisTick === 'number') cancelAnimationFrame(lenisTick);
  lenis.destroy();
  lenis = null;
  lenisTick = null;
}

/*
  ONE "THE PAGE SCROLLED" SIGNAL. With Lenis running, the browser's own scroll
  event isn't a reliable way to hear about scrolling, so anything that reacts
  to the scroll listens to both. Being called twice is harmless: every
  handler only reads the current position.
*/
const scrollListeners = new Set();
function onScroll(handler) {
  scrollListeners.add(handler);
  window.addEventListener('scroll', handler, { passive: true });
  lenis?.on('scroll', handler);
}

/** Scroll to a position or element, smoothly when that's allowed. */
function scrollToTarget(target) {
  if (lenis) return lenis.scrollTo(target, { offset: -80, duration: 1.2 });
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
  if (typeof target === 'number') window.scrollTo({ top: target, behavior });
  else target?.scrollIntoView({ behavior });
}


/* ======================================================= 3. Reveals ====== */

/*
  LINE MASKS. A heading marked data-reveal="lines" is shown line by line,
  each line rising out from behind its own mask.

  The browser decides where a heading's lines break, and that depends on the
  screen width and the font, so the lines are worked out HERE, in the
  browser, after the fonts have arrived:
    1. every word is wrapped in a span (keeping any <em> or <span> it sat in)
    2. words are grouped by their height on the page — same height, same line
    3. each group is wrapped in .line > .line-inner

  Once the reveal has played, the heading is put back EXACTLY as it was. That
  way, if the window is later resized, the browser re-flows plain text as
  normal rather than our frozen lines, and a screen reader reads a clean
  heading rather than a pile of spans.
*/
const SPLIT_ORIGINAL = new WeakMap();

function splitLines(heading) {
  if (!SPLIT_ORIGINAL.has(heading)) SPLIT_ORIGINAL.set(heading, heading.innerHTML);
  heading.innerHTML = SPLIT_ORIGINAL.get(heading);

  /* 1. Words, each remembering the inline elements around it. */
  const words = [];
  const walk = (node, wrappers) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        child.textContent.split(/(\s+)/).forEach((piece) => {
          if (!piece) return;
          if (/^\s+$/.test(piece)) { words.push({ space: true }); return; }
          words.push({ text: piece, wrappers });
        });
      } else if (child.nodeName === 'BR') {
        words.push({ br: true });
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child, [...wrappers, child]);
      }
    });
  };
  walk(heading, []);

  const makeWord = (word) => {
    let node = Object.assign(document.createElement('span'), { className: 'w' });
    node.textContent = word.text;
    /* Rebuild the <em> etc. around this one word, innermost first. */
    for (let i = word.wrappers.length - 1; i >= 0; i -= 1) {
      const shell = word.wrappers[i].cloneNode(false);
      shell.append(node);
      node = shell;
    }
    return node;
  };

  /* Each word remembers whether a space came before it, so "Hayaat," keeps
     its comma tight against the word in front. */
  heading.textContent = '';
  const placed = [];
  let gap = false;
  words.forEach((word) => {
    if (word.space) { heading.append(' '); gap = true; return; }
    if (word.br) { heading.append(document.createElement('br')); placed.push({ br: true }); gap = false; return; }
    const node = makeWord(word);
    heading.append(node);
    placed.push({ node, gap });
    gap = false;
  });

  /* 2. Group by line: a new line starts wherever a word sits lower. */
  const lines = [];
  let top = null;
  placed.forEach((item) => {
    if (item.br) { top = null; return; }
    const y = item.node.getBoundingClientRect().top;
    if (top === null || Math.abs(y - top) > 4) { lines.push([]); top = y; }
    lines[lines.length - 1].push(item);
  });

  /* 3. Wrap each line. */
  heading.textContent = '';
  lines.forEach((nodes, index) => {
    const line = Object.assign(document.createElement('span'), { className: 'line' });
    const inner = Object.assign(document.createElement('span'), { className: 'line-inner' });
    inner.style.setProperty('--line', String(index));
    nodes.forEach((item, i) => { if (i && item.gap) inner.append(' '); inner.append(item.node); });
    line.append(inner);
    heading.append(line);
  });
  heading.dataset.split = 'true';
  return lines.length;
}

function restoreLines(heading) {
  if (!SPLIT_ORIGINAL.has(heading)) return;
  heading.innerHTML = SPLIT_ORIGINAL.get(heading);
  delete heading.dataset.split;
}

/*
  THE REVEAL OBSERVER — Taiba's, with the same failsafe.

  Things are only ever hidden when <html> has the "motion" class (see the
  <head>). This then shows each one as it comes into view, once.
*/
function mountReveals() {
  const nodes = $$('[data-reveal]');
  if (!nodes.length) return;

  /* Number siblings so they stagger. Counted per parent, so a section further
     down starts again at 0 instead of inheriting a long delay. */
  const seen = new Map();
  nodes.forEach((node) => {
    if (node.style.getPropertyValue('--i')) return;
    const index = seen.get(node.parentElement) ?? 0;
    node.style.setProperty('--i', String(index));
    seen.set(node.parentElement, index + 1);
  });

  const show = (node) => node.setAttribute('data-revealed', '');
  const showAll = () => nodes.forEach(show);

  if (!document.documentElement.classList.contains('motion') || !('IntersectionObserver' in window)) {
    showAll();
    return;
  }

  /* Split the line-mask headings — after the fonts have arrived, because
     the real font breaks lines in different places from the fallback. */
  const lineHeadings = nodes.filter((node) => node.dataset.reveal === 'lines');
  const splitAll = () => lineHeadings.forEach((heading) => {
    if (!heading.hasAttribute('data-revealed')) splitLines(heading);
  });

  /* After the reveal has played, give the heading back its plain markup. */
  const settle = (heading) => {
    const count = $$('.line', heading).length;
    const i = Number(heading.style.getPropertyValue('--i')) || 0;
    const ms = 1100 + count * 100 + i * 80 + 150;
    setTimeout(() => restoreLines(heading), ms);
  };

  let reported = false;
  const observer = new IntersectionObserver((entries) => {
    reported = true;
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const node = entry.target;
      show(node);
      if (node.dataset.split) settle(node);
      observer.unobserve(node);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  /* Wait for the fonts — but never more than 700ms. A slow font must not
     hold the whole page back; at worst a heading's lines are measured in
     the fallback face and re-measured on the next resize. */
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    /* If measuring a heading ever goes wrong, the headings just fade in
       whole — the rest of the page must still be revealed. */
    try { splitAll(); } catch (error) { console.error('[reveal] could not split a heading into lines:', error); }
    nodes.forEach((node) => observer.observe(node));
    if (document.visibilityState === 'visible') arm();
  };
  Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 700))]).then(start);

  /* A window resize before a heading has been reached: re-measure its lines. */
  let resizeTimer = null;
  let lastWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastWidth) return;   // phones fire resize on scroll (the address bar)
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(splitAll, 200);
  });

  /*
    FAILSAFE, kept from Taiba. If the observer never reports, every hidden
    thing would stay hidden — a blank page. If nothing has come back after
    1.5 seconds of the page actually being on screen, show everything. (A
    background tab gets no intersection reports at all, so the clock only
    runs while the page is visible.)
  */
  let failsafe = null;
  const arm = () => {
    clearTimeout(failsafe);
    failsafe = setTimeout(() => {
      if (reported) return;
      console.warn('[reveal] IntersectionObserver never reported — showing everything.');
      observer.disconnect();
      lineHeadings.forEach(restoreLines);
      showAll();
    }, 1500);
  };
  /* The clock starts once we are actually observing (see start above). */
  document.addEventListener('visibilitychange', () => { if (started && document.visibilityState === 'visible') arm(); });
}


/* ================================================== 4. Scroll effects ===== */

/*
  PARALLAX. A picture marked data-parallax="0.12" drifts against the scroll
  by up to 12% of its frame. It's scaled up by the same amount first so its
  edges never show. Desktop only, through GSAP's ScrollTrigger with `scrub`,
  which ties the movement directly to the scroll position — no timing of its
  own, so it can never lag or overshoot.
*/
function mountParallax() {
  const nodes = $$('[data-parallax]');
  if (!nodes.length || !gsapReady || !richMotionAllowed()) return;
  nodes.forEach((node) => {
    const amount = clamp(Number(node.dataset.parallax) || 0.1, 0.02, 0.3);
    node.style.scale = String(1 + amount);   // separate from `transform`, so GSAP's y doesn't overwrite it
    window.gsap.fromTo(node,
      { yPercent: -amount * 50 },
      {
        yPercent: amount * 50,
        ease: 'none',
        scrollTrigger: { trigger: node.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
  });
}

/*
  THE THREAD between sections — Taiba's, unchanged in behaviour. Drawn fully
  in CSS; this winds it back to 0 and lets the scroll draw it in.
*/
function mountThreads() {
  const threads = $$('[data-thread]');
  if (!threads.length || !motionAllowed()) return;
  let frame = 0;
  const update = () => {
    frame = 0;
    const height = window.innerHeight;
    threads.forEach((thread) => {
      const top = thread.getBoundingClientRect().top;
      if (top > height * 1.2 || top < -height * 0.5) return;
      const progress = (height * 0.92 - top) / (height * 0.42);
      thread.style.setProperty('--p', clamp(progress, 0, 1).toFixed(3));
    });
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  threads.forEach((thread) => thread.style.setProperty('--p', '0'));
  onScroll(schedule);
  window.addEventListener('resize', schedule);
  schedule();
}

/*
  THE STICKY STORY. The picture column is held by CSS (position: sticky).
  All this does is notice which step is crossing the middle of the screen
  and light it, and its picture.
*/
function mountStories() {
  $$('[data-story]').forEach((story) => {
    const steps = $$('[data-story-step]', story);
    const pictures = $$('.story-media img', story);
    const media = $('.story-media', story);
    if (!steps.length) return;

    const light = (index) => {
      steps.forEach((step, i) => step.toggleAttribute('data-on', i === index));
      pictures.forEach((img, i) => img.toggleAttribute('data-on', i === Math.min(index, pictures.length - 1)));
    };
    light(0);
    media?.setAttribute('data-ready', '');

    if (!('IntersectionObserver' in window)) return;
    /* A thin band across the middle of the screen: whichever step is in it is lit. */
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) light(steps.indexOf(entry.target));
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((step) => observer.observe(step));
  });
}

/*
  COUNTERS. <span class="count" data-count="12500">12,500</span> counts up
  from 0 the first time it's seen.

  The real number stays in the page the whole time (for search engines,
  screen readers, and anyone with reduced motion). A second copy is laid on
  top to do the counting, and the real one is only hidden while it counts —
  so the width never changes and nothing on the line jumps.
*/
function mountCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;
  if (!motionAllowed() || !('IntersectionObserver' in window)) return;

  const format = new Intl.NumberFormat('en-GB');
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);   // fast at first, settling gently

  const run = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target) || target <= 0) return;
    const final = el.innerHTML;
    el.innerHTML = `<span class="count-final">${final}</span><span class="count-live" aria-hidden="true"></span>`;
    const live = $('.count-live', el);
    const prefix = el.dataset.prefix ?? '';
    const suffix = el.dataset.suffix ?? '';
    const duration = clamp(Number(el.dataset.duration) || 1800, 600, 4000);
    el.setAttribute('data-counting', '');
    let start = null;
    const tick = (now) => {
      start ??= now;
      const t = clamp((now - start) / duration, 0, 1);
      live.textContent = `${prefix}${format.format(Math.round(target * easeOut(t)))}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
      else { el.removeAttribute('data-counting'); el.innerHTML = final; }
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      run(entry.target);
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => observer.observe(el));
}

/*
  FILMS — Taiba's rule: a video plays only while you can see it, and never
  under reduced motion (it shows its poster still instead).
*/
function mountFilms() {
  $$('video[data-film]').forEach((video) => {
    if (prefersReducedMotion()) { video.removeAttribute('autoplay'); video.pause(); return; }
    const play = () => { const p = video.play(); p?.catch?.(() => {}); };
    if (!('IntersectionObserver' in window)) { play(); return; }
    /* Don't fetch the film until the page has finished loading: the poster
       does the job meanwhile and the page gets the bandwidth. */
    const start = () => {
      video.preload = 'auto';
      new IntersectionObserver((entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? play() : video.pause()));
      }, { threshold: 0.2 }).observe(video);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  });
}


/*
  THE STATEMENT THAT FILLS IN AS YOU SCROLL ("Who we are").
  Each word starts faint and turns solid, in reading order, as the
  paragraph travels up the screen — so the scroll itself reads it to you.
  Only opacity changes. With reduced motion it's simply all solid.
*/
function mountScrubWords() {
  const blocks = $$('[data-scrub-words]');
  if (!blocks.length || !motionAllowed()) return;

  blocks.forEach((block) => {
    const words = block.textContent.trim().split(/\s+/);
    const safe = (text) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    /* Screen readers get the whole sentence once, in a hidden copy; the
       word-by-word copy is for the eyes only. */
    block.innerHTML = `<span class="sr-only">${safe(block.textContent.trim())}</span>` +
      words.map((word) => `<span class="sw" aria-hidden="true">${safe(word)}</span>`).join(' ');
    const spans = $$('.sw', block);
    const FAINT = 0.2;
    let last = -1;
    let frame = 0;
    let active = false;

    const update = () => {
      frame = 0;
      const box = block.getBoundingClientRect();
      const vh = window.innerHeight;
      /* 0 when the paragraph's top reaches 85% down the screen, 1 when its
         bottom reaches 45% — so it's finished while it's still comfortably
         in view. */
      const progress = clamp((vh * 0.85 - box.top) / (box.height + vh * 0.4), 0, 1);
      const lit = progress * (spans.length + 2);
      const rounded = Math.round(lit * 10) / 10;
      if (rounded === last) return;
      last = rounded;
      spans.forEach((span, i) => {
        const o = clamp(lit - i, 0, 1);
        span.style.setProperty('--o', (FAINT + o * (1 - FAINT)).toFixed(2));
      });
    };
    const schedule = () => { if (active && !frame) frame = requestAnimationFrame(update); };

    /* Only listen while it's anywhere near the screen. */
    new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) schedule();
    }, { rootMargin: '20% 0px 20% 0px' }).observe(block);
    /* No first update() here: the words stay fully solid until the
       paragraph is near the screen, then the fill takes over. */
    onScroll(schedule);
  });
}

/*
  THE SLOW ZOOM on the emergency photograph: as you scroll through the
  section, the picture eases from 115% to 100%. Tied to the scroll by
  ScrollTrigger (scrub), on the whole section — not the picture, which is
  sticky and would confuse the measurement. Desktop only.
*/
function mountScrubZoom() {
  if (!gsapReady || !richMotionAllowed()) return;
  $$('[data-scrub-zoom]').forEach((node) => {
    const section = node.closest('section') ?? node.parentElement;
    window.gsap.fromTo(node, { scale: 1.15 }, {
      scale: 1,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: true },
    });
  });
}

/*
  THE COUNTRY SELECTOR ("Where we work"). Real tabs, the way a screen
  reader expects them: Left/Right (or Up/Down) move between countries,
  Home and End jump to the ends, and only the chosen tab is in the Tab order.
*/
function mountTabs() {
  $$('[role="tablist"]').forEach((list) => {
    const tabs = $$('[role="tab"]', list);
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
    const select = (index, { focus = false, user = false } = {}) => {
      tabs.forEach((tab, i) => {
        const on = i === index;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        panels[i]?.toggleAttribute('data-on', on);
        if (panels[i]) panels[i].hidden = false;   // visibility is the CSS's job, so the crossfade can run
        panels[i]?.setAttribute('aria-hidden', String(!on));
      });
      if (focus) tabs[index].focus({ preventScroll: true });
      /* On a phone the tabs are a sideways-scrolling row: slide the row (only
         the row, never the page) so the chosen one is in view. Only when the
         visitor picks a tab — never on page load. */
      if (user && list.scrollWidth > list.clientWidth) {
        const tab = tabs[index];
        const left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
        list.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i, { user: true }));
      tab.addEventListener('keydown', (event) => {
        const keys = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(event.key in keys)) return;
        event.preventDefault();
        select((keys[event.key] + tabs.length) % tabs.length, { focus: true, user: true });
      });
    });
    select(Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true')));
  });
}

/*
  THE HERO SLIDES.

  Up to three slides; one shows at a time. Every 7 seconds the next one
  crossfades in and its words arrive again in order (label, headline line by
  line, text, buttons). The thin line under each number fills as its slide
  plays.

  Calm, and always in the visitor's control:
    - a Pause button (an accessibility requirement for anything that moves
      on its own for more than 5 seconds), plus Previous / Next
    - it pauses while the mouse is over it or a key is being used inside it,
      and while the tab is in the background
    - with reduced motion it never turns by itself, and nothing animates
    - swipe left or right on a phone

  Films: a slide's video is only fetched once the page has fully loaded, only
  played while its slide is showing, and never with reduced motion or a
  phone's data saver switched on. The still photo shows until then.
*/
function mountHero() {
  const hero = $('[data-hero]');
  if (!hero) return;
  const slides = $$('[data-slide]', hero);
  const goButtons = $$('[data-hero-go]', hero);
  const pauseButton = $('[data-hero-pause]', hero);
  const DURATION = 7000;
  const animate = document.documentElement.classList.contains('motion');
  const saveData = Boolean(navigator.connection?.saveData);
  let pageLoaded = document.readyState === 'complete';

  let index = 0;
  let paused = !animate;              // reduced motion: never turns on its own
  let held = false;                   // mouse over it / keyboard inside it
  let elapsed = 0;
  let lastTick = 0;
  let frame = 0;

  /* -- Words in, line by line -------------------------------------------- */
  const showWords = (slide) => {
    const heading = $('[data-hero-lines]', slide);
    if (!animate) { slide.setAttribute('data-shown', ''); return; }
    if (heading) {
      heading.removeAttribute('data-done');
      heading.removeAttribute('data-revealed');
      try { splitLines(heading); } catch { /* the heading just fades in whole */ }
    }
    /* Two frames, so the browser has drawn the lines in their starting place
       before they are told to move. */
    requestAnimationFrame(() => requestAnimationFrame(() => {
      slide.setAttribute('data-shown', '');
      heading?.setAttribute('data-revealed', '');
      const lines = heading ? $$('.line', heading).length : 0;
      setTimeout(() => {
        if (!slide.hasAttribute('data-active') || !heading) return;
        restoreLines(heading);
        heading.setAttribute('data-done', '');
      }, 1300 + lines * 100);
    }));
  };
  const hideWords = (slide) => {
    slide.removeAttribute('data-shown');
    const heading = $('[data-hero-lines]', slide);
    if (heading) { restoreLines(heading); heading.removeAttribute('data-revealed'); heading.removeAttribute('data-done'); }
  };

  /* -- Films --------------------------------------------------------------- */
  const playFilm = (slide) => {
    const video = $('[data-hero-video]', slide);
    if (!video || !animate || saveData || !pageLoaded) return;
    if (video.preload !== 'auto') { video.preload = 'auto'; video.load(); }
    video.addEventListener('playing', () => video.setAttribute('data-playing', ''), { once: true });
    video.addEventListener('error', () => video.remove(), { once: true });
    video.play()?.catch?.(() => { /* refused (e.g. Low Power Mode): the photo stays */ });
  };
  const stopFilm = (slide) => { $('[data-hero-video]', slide)?.pause(); };

  /* -- Changing slide --------------------------------------------------------- */
  const setProgress = (value) => {
    goButtons[index]?.querySelector('.hero-progress-fill')?.style.setProperty('--progress', value.toFixed(4));
  };

  const go = (next) => {
    next = (next + slides.length) % slides.length;
    if (next === index && slides[index].hasAttribute('data-shown')) return;
    const from = slides[index];
    const to = slides[next];
    if (from !== to) {
      from.removeAttribute('data-active');
      from.setAttribute('inert', '');
      from.setAttribute('aria-hidden', 'true');
      stopFilm(from);
      setTimeout(() => { if (!from.hasAttribute('data-active')) hideWords(from); }, 1200);
    }
    goButtons.forEach((button, i) => {
      button.toggleAttribute('aria-current', i === next);
      if (i === next) button.setAttribute('aria-current', 'true');
      /* Lines already played stay full; the ones still to come are empty. */
      button.querySelector('.hero-progress-fill')?.style.setProperty('--progress', i < next ? '1' : '0');
    });
    index = next;
    to.setAttribute('data-active', '');
    to.removeAttribute('inert');
    to.removeAttribute('aria-hidden');
    elapsed = 0;
    showWords(to);
    playFilm(to);
  };

  /* -- The clock --------------------------------------------------------------- */
  const tick = (now) => {
    frame = requestAnimationFrame(tick);
    const dt = lastTick ? now - lastTick : 0;
    lastTick = now;
    if (paused || held || document.hidden) return;
    elapsed += dt;
    setProgress(Math.min(1, elapsed / DURATION));
    if (elapsed >= DURATION) go(index + 1);
  };

  /* The first slide: its words arrive once the fonts are ready, so the
     lines are measured in the real typeface. */
  Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 700))]).then(() => showWords(slides[0]));
  window.addEventListener('load', () => { pageLoaded = true; playFilm(slides[index]); }, { once: true });
  if (slides.length < 2) return;

  const setPaused = (value) => {
    paused = value;
    pauseButton?.setAttribute('aria-pressed', String(value));
    pauseButton?.setAttribute('aria-label', value ? 'Play the slides' : 'Pause the slides');
  };
  setPaused(paused);

  $('[data-hero-prev]', hero)?.addEventListener('click', () => go(index - 1));
  $('[data-hero-next]', hero)?.addEventListener('click', () => go(index + 1));
  pauseButton?.addEventListener('click', () => setPaused(!paused));
  goButtons.forEach((button, i) => button.addEventListener('click', () => go(i)));

  hero.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') held = true; });
  hero.addEventListener('pointerleave', () => { held = false; });
  hero.addEventListener('focusin', (event) => { if (event.target.matches(':focus-visible')) held = true; });
  hero.addEventListener('focusout', () => { held = false; });
  hero.addEventListener('keydown', (event) => {
    if (event.target.closest('input, select, textarea')) return;
    if (event.key === 'ArrowRight') go(index + 1);
    if (event.key === 'ArrowLeft') go(index - 1);
  });

  /* Swipe: a sideways drag of more than 50px that is more sideways than down. */
  let startX = null, startY = null;
  hero.addEventListener('touchstart', (event) => { startX = event.touches[0].clientX; startY = event.touches[0].clientY; }, { passive: true });
  hero.addEventListener('touchend', (event) => {
    if (startX === null) return;
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  frame = requestAnimationFrame(tick);
}


/* ================================================== 5. Pointer effects ==== */

/*
  THE MAGNETIC BUTTON. When the mouse comes near a [data-magnetic] button,
  the button leans towards it — a few pixels, never more — and its label
  leans a little further, which gives it depth. When the mouse leaves, it
  settles back. The movement is a lerp (each frame it goes 18% of the way to
  where it wants to be), the same technique as Taiba's cursor, which is what
  makes it feel like it has weight rather than snapping.

  Mouse only. Never on touch, never with reduced motion.
*/
function mountMagnetic() {
  if (!richMotionAllowed()) return;
  $$('[data-magnetic]').forEach((button) => {
    const label = $('.btn-label', button);
    const STRENGTH = 0.28;
    const REACH = 28;   // how far outside the button the pull starts
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0;

    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      button.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (label) { label.style.setProperty('--lx', `${(x * 0.45).toFixed(2)}px`); label.style.setProperty('--ly', `${(y * 0.45).toFixed(2)}px`); }
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) frame = requestAnimationFrame(loop);
      else frame = 0;
    };
    const kick = () => { if (!frame) frame = requestAnimationFrame(loop); };

    const onMove = (event) => {
      const box = button.getBoundingClientRect();
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const inside = Math.abs(dx) < box.width / 2 + REACH && Math.abs(dy) < box.height / 2 + REACH;
      tx = inside ? dx * STRENGTH : 0;
      ty = inside ? dy * STRENGTH * 1.2 : 0;
      kick();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    button.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); });
  });
}


/* =========================================================== 6. Chrome ===== */

/*
  THE HEADER. Two states, both attributes the CSS styles:
    data-scrolled   past 24px: it shrinks and goes solid
    data-tone="over"  set in the HTML on pages whose hero is dark: until you
                    scroll, the bar is transparent with light lettering
  Unlike Taiba's, it NEVER hides — the Donate button must always be there.
*/
function mountHeader() {
  const header = $('[data-header]');
  if (!header) return;
  let wasScrolled = null;
  const update = () => {
    const scrolled = window.scrollY > 24;
    if (scrolled === wasScrolled) return;
    wasScrolled = scrolled;
    header.toggleAttribute('data-scrolled', scrolled);
  };
  onScroll(update);
  update();
}

/*
  THE MENU (phones and tablets). Behaves like a dialog: the page behind
  doesn't scroll, Tab stays inside, Escape closes, focus goes back to the
  button that opened it.
*/
function mountMenu() {
  const menu = $('[data-menu]');
  const opener = $('[data-menu-open]');
  if (!menu || !opener) return;
  const closer = $('[data-menu-close]', menu);
  $$('.menu-links a', menu).forEach((link, i) => link.style.setProperty('--i', String(i)));

  const focusables = () => $$('a, button, input, select', menu).filter((el) => !el.disabled);

  const onKey = (event) => {
    if (event.key === 'Escape') close();
    if (event.key !== 'Tab') return;
    const items = focusables();
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  function open() {
    document.body.dataset.menu = 'open';
    menu.removeAttribute('inert');
    menu.setAttribute('aria-hidden', 'false');
    opener.setAttribute('aria-expanded', 'true');
    lenis?.stop();
    document.addEventListener('keydown', onKey);
    setTimeout(() => closer?.focus(), 50);
  }
  function close() {
    delete document.body.dataset.menu;
    menu.setAttribute('inert', '');
    menu.setAttribute('aria-hidden', 'true');
    opener.setAttribute('aria-expanded', 'false');
    lenis?.start();
    document.removeEventListener('keydown', onKey);
    opener.focus();
  }

  opener.addEventListener('click', open);
  closer?.addEventListener('click', close);
  /* A link to a section on the same page closes the menu first. */
  $$('a', menu).forEach((link) => link.addEventListener('click', () => { if (document.body.dataset.menu) close(); }));
}

/* THE MOBILE DONATE BAR: the arrow opens and closes the full panel. */
function mountDonateBar() {
  const bar = $('[data-donate-bar]');
  if (!bar) return;
  const toggle = $('[data-donate-bar-toggle]', bar);
  const panel = $('.donate-bar-panel', bar);
  const set = (open) => {
    bar.toggleAttribute('data-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    panel.toggleAttribute('inert', !open);
  };
  set(false);
  toggle.addEventListener('click', () => set(!bar.hasAttribute('data-open')));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && bar.hasAttribute('data-open')) set(false); });
}

/* Links to "#something" on the same page scroll there smoothly (Lenis-aware). */
function mountAnchors() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    scrollToTarget(target);
    history.pushState(null, '', link.hash);
  });
}


/* ========================================================= 7. Donating ===== */

/*
  BUILDING THE DONATION LINK.

  content.js holds one pattern, e.g.
     https://donate.example.org/?amount={amount}&freq={frequency}&fund={appeal}
  and this fills in the {gaps}. The build does the same thing for the
  ordinary Donate links in the page (so they work with no JavaScript at
  all); this is for the quick-donate forms, where the visitor picks.

  Until the charity has given us its donation link, there is nowhere real to
  send anyone. Rather than pretend, the form says so plainly.
*/
function donationUrl({ amount, frequency, appeal }) {
  const donate = CONFIG.donate ?? {};
  const appealInfo = (CONFIG.appeals ?? []).find((a) => a.slug === appeal) ?? {};
  const pattern = appealInfo.donateLink || donate.link;
  if (!pattern) return null;
  const values = {
    amount: amount ? String(amount) : '',
    frequency: donate.frequencyValues?.[frequency] ?? frequency ?? '',
    appeal: appealInfo.donateCode || appeal || '',
  };
  let url = pattern.replace(/\{(amount|frequency|appeal)\}/g, (_, key) => encodeURIComponent(values[key]));
  /* Tidy away any parameters left empty, e.g. "&amount=" */
  try {
    const parsed = new URL(url, window.location.href);
    [...parsed.searchParams.entries()].forEach(([key, value]) => { if (value === '') parsed.searchParams.delete(key); });
    url = parsed.href;
  } catch { /* not a full URL — use as is */ }
  return url;
}

/*
  THE QUICK-DONATE FORMS. Any <form data-quick-donate> — the hero bar, the
  mobile bar, the Donate page. They share no state on purpose: each is its
  own little form.

  With no JavaScript, the form still works: it is an ordinary form that
  goes to /donate with the choices in the address.
*/
function mountQuickDonate() {
  $$('form[data-quick-donate]').forEach((form) => {
    const other = $('[data-other-amount]', form);
    const otherInput = $('input', other ?? form);
    const submitLabel = $('[data-qd-label]', form);
    const symbol = CONFIG.donate?.symbol ?? '£';

    const read = () => {
      const data = new FormData(form);
      const choice = data.get('amount');
      const amount = choice === 'other' ? Number(otherInput?.value || 0) : Number(choice || 0);
      return {
        amount: amount > 0 ? Math.round(amount * 100) / 100 : 0,
        frequency: data.get('frequency') || 'once',
        appeal: data.get('appeal') || CONFIG.donate?.defaultAppeal || '',
      };
    };

    const refresh = () => {
      const { amount, frequency } = read();
      const isOther = new FormData(form).get('amount') === 'other';
      if (other) other.hidden = !isOther;
      if (submitLabel) {
        const money = amount ? `${symbol}${amount.toLocaleString('en-GB')}` : '';
        submitLabel.textContent = money ? `Donate ${money}${frequency === 'monthly' ? ' a month' : ''}` : 'Donate';
      }
    };

    form.addEventListener('change', (event) => {
      if (event.target.value === 'other') setTimeout(() => otherInput?.focus(), 30);
      refresh();
    });
    otherInput?.addEventListener('input', refresh);

    form.addEventListener('submit', (event) => {
      const choice = read();
      if (!choice.amount) {
        event.preventDefault();
        otherInput?.focus();
        toast('Please choose or type an amount.');
        return;
      }
      const url = donationUrl(choice);
      if (!url) {
        event.preventDefault();
        toast('The donation link hasn’t been set yet. It goes in <code>content.js</code> → <code>donate.link</code>.');
        return;
      }
      event.preventDefault();
      window.location.href = url;
    });

    if (form.hasAttribute('data-from-query')) applyQuery(form, otherInput);
    refresh();
  });
}

/*
  The Donate page opens with whatever the address asks for:
  /donate?appeal=zakat&frequency=monthly&amount=25
  (A quick-donate form sent without JavaScript arrives this way too, with
  amount=other&other=30.)
*/
function applyQuery(form, otherInput) {
  const params = new URLSearchParams(window.location.search);
  const frequency = params.get('frequency');
  if (frequency === 'once' || frequency === 'monthly') {
    const radio = $(`input[name="frequency"][value="${frequency}"]`, form);
    if (radio) radio.checked = true;
  }
  const appeal = params.get('appeal');
  const select = $('select[name="appeal"]', form);
  if (appeal && select && [...select.options].some((o) => o.value === appeal)) select.value = appeal;

  let amount = params.get('amount');
  if (amount === 'other') amount = params.get('other');
  const value = Number(amount);
  if (value > 0) {
    const preset = $(`input[name="amount"][value="${value}"]`, form);
    if (preset) preset.checked = true;
    else {
      const other = $('input[name="amount"][value="other"]', form);
      if (other) other.checked = true;
      if (otherInput) otherInput.value = String(value);
    }
  }
}

/* The ordinary Donate links in the page when the link isn't set yet. */
function mountMissingDonateLinks() {
  $$('a[data-donate-missing]').forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    toast('The donation link hasn’t been set yet. It goes in <code>content.js</code> → <code>donate.link</code>.');
  }));
}


/* ===================================================== 7b. Page tools ===== */

/*
  THE APPEAL FILTERS (/appeals). Buttons for each kind of appeal, plus the
  address: /appeals?category=winter or /appeals?country=lebanon (which is
  where the "Our work" cards and the country panels send people).
  The address is kept up to date, so a filtered list can be shared.
*/
function mountAppealFilter() {
  const root = $('[data-appeal-filter]');
  if (!root) return;
  const cards = $$('.appeal-card', root);
  const bar = $('.filters', root);
  const countryChip = $('[data-filter-country]', root);
  const countryLabel = $('[data-filter-country-name]', root);
  const empty = $('[data-appeal-empty]', root);
  const status = $('[data-filter-status]', root);
  const names = JSON.parse(root.dataset.categoryNames || '{}');
  const countries = JSON.parse(root.dataset.countryNames || '{}');
  const params = new URLSearchParams(window.location.search);
  let category = params.get('category') || '';
  let country = params.get('country') || '';

  /* A link can ask for a kind of appeal that has none open right now
     (e.g. Water). It gets a button of its own, so the visitor can see
     what they asked for and the honest "nothing here right now". */
  if (category && !$(`[data-filter="${CSS.escape(category)}"]`, bar) && names[category]) {
    const chip = Object.assign(document.createElement('button'), { className: 'chip', type: 'button', textContent: names[category] });
    chip.dataset.filter = category;
    countryChip.before(chip);
  }

  const apply = (fromUser) => {
    let shown = 0;
    cards.forEach((card) => {
      const match = (!category || card.dataset.category === category) && (!country || card.dataset.country === country);
      card.hidden = !match;
      if (match) {
        shown += 1;
        if (fromUser) card.setAttribute('data-revealed', '');
      }
    });
    $$('[data-filter]', bar).forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.filter === category)));
    countryChip.hidden = !country;
    countryLabel.textContent = countries[country] || country;
    empty.hidden = shown > 0;
    status.textContent = `${shown} ${shown === 1 ? 'appeal' : 'appeals'} shown`;
    if (fromUser) {
      const next = new URLSearchParams();
      if (category) next.set('category', category);
      if (country) next.set('country', country);
      history.replaceState(null, '', `${window.location.pathname}${next.size ? `?${next}` : ''}`);
    }
  };

  bar.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-filter]');
    if (chip) { category = chip.dataset.filter; apply(true); return; }
    if (event.target.closest('[data-filter-country]')) { country = ''; apply(true); }
  });
  $('[data-filter-reset]', root)?.addEventListener('click', () => { category = ''; country = ''; apply(true); });
  apply(false);
}

/*
  THE ZAKAT CALCULATOR (/zakat#calculator).
  Adds up what you own, takes away what you owe now, compares it with the
  nisab, and works out 2.5%. Gold and silver can be entered by weight: the
  grams are turned into pounds at the price in content.js → zakat.
  Everything happens here in the browser; nothing is sent anywhere.
*/
function mountZakat() {
  const form = $('form[data-zakat]');
  if (!form) return;
  const d = form.dataset;
  const rate = Number(d.rate) || 0.025;
  const symbol = d.symbol || '£';
  const nisab = Number(d.standard === 'gold' ? d.nisabGold : d.nisabSilver) || 0;
  const prices = { gold: Number(d.goldPrice) || 0, silver: Number(d.silverPrice) || 0 };
  const appeal = d.appeal || 'zakat';
  const out = (key) => $(`[data-zk-out="${key}"]`, form);
  const actions = $('[data-zk-actions]', form);
  const pay = $('[data-zk-pay="once"]', form);
  const payMonthly = $('[data-zk-pay="monthly"]', form);
  const pennies = (n) => Math.round(n * 100) / 100;
  const fmt = (n) => `${symbol}${n.toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
  const value = (input) => Math.max(0, Number(input.value) || 0);
  const linkFor = (amount, frequency) =>
    donationUrl({ amount, frequency, appeal }) ??
    `/donate?appeal=${encodeURIComponent(appeal)}&frequency=${frequency}&amount=${amount}`;

  const update = () => {
    const assets = $$('[data-zk="asset"]', form).reduce((sum, input) => sum + value(input), 0);
    const debts = $$('[data-zk="debt"]', form).reduce((sum, input) => sum + value(input), 0);
    const net = Math.max(0, assets - debts);
    const due = net > 0 && net >= nisab ? pennies(net * rate) : 0;
    const monthly = Math.ceil((due / 12) * 100) / 100;

    out('assets').textContent = fmt(pennies(assets));
    out('debts').textContent = fmt(pennies(debts));
    out('net').textContent = fmt(pennies(net));
    out('due').textContent = fmt(due);
    out('message').textContent = !assets
      ? 'Enter your figures above.'
      : due
        ? `Your wealth is above the nisab, so Zakat is due: ${fmt(due)}.`
        : `Your wealth is below the nisab of ${fmt(nisab)}, so no Zakat is due. Sadaqah is always welcome.`;

    actions.hidden = !due;
    if (due) {
      $('[data-zk-pay-label]', pay).textContent = `Pay ${fmt(due)} Zakat`;
      $('[data-zk-monthly-label]', payMonthly).textContent = `Or ${fmt(monthly)} a month for 12 months`;
      pay.href = linkFor(due, 'once');
      payMonthly.href = linkFor(monthly, 'monthly');
    }
  };

  /* Weight in grams → value in pounds. Typing a value yourself clears the grams. */
  $$('[data-zk-grams]', form).forEach((grams) => {
    const target = document.getElementById(grams.dataset.zkFor);
    grams.addEventListener('input', () => {
      const g = Number(grams.value) || 0;
      target.value = g ? String(pennies(g * prices[grams.dataset.zkGrams])) : '';
      update();
    });
    target.addEventListener('input', () => { grams.value = ''; });
  });

  form.addEventListener('input', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  update();
}

/*
  THE CONTACT AND VOLUNTEER FORMS. With a form-service link in content.js
  → forms, the message is sent in the background and the form is replaced
  by a thank-you, so the visitor stays on the page. Without one, sending it
  says plainly that it isn't connected, instead of losing the message.
*/
function mountForms() {
  $$('form[data-form]').forEach((form) => form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.hasAttribute('data-form-missing')) {
      toast('This form isn’t connected yet, so nothing was sent. Its link goes in <code>content.js</code> → <code>forms</code>.');
      return;
    }
    const button = $('button[type="submit"]', form);
    button.disabled = true;
    try {
      const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(String(response.status));
      form.innerHTML = '<div class="form-done" role="status" tabindex="-1"><h3 class="display-4">Thank you.</h3><p>Your message has been sent. We’ll reply as soon as we can.</p></div>';
      $('.form-done', form).focus();
    } catch {
      button.disabled = false;
      toast('Sorry, that didn’t send. Please try again, or reach us another way.');
    }
  }));
}

/*
  SHARE BUTTONS (appeal and news pages). The links are filled in here with
  the page's own address. On a phone there's also a "Share" button that
  opens the phone's own share sheet.
*/
function mountShare() {
  $$('[data-share]').forEach((box) => {
    const url = window.location.href.split('#')[0];
    const title = box.dataset.shareTitle || document.title;
    const whatsapp = $('[data-share-whatsapp]', box);
    const facebook = $('[data-share-facebook]', box);
    if (whatsapp) whatsapp.href = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
    if (facebook) facebook.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
    $('[data-share-copy]', box)?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(url); toast('Link copied.'); }
      catch { toast('Couldn’t copy the link. It’s in your browser’s address bar.'); }
    });
    const native = $('[data-share-native]', box);
    if (native && navigator.share && isTouch()) {
      native.hidden = false;
      native.addEventListener('click', () => navigator.share({ title, url }).catch(() => {}));
    }
  });
}


/* ============================================================ 8. Start ===== */

async function start() {
  /* Everything that doesn't need the libraries, straight away. */
  mountHeader();
  mountMenu();
  mountDonateBar();
  mountAnchors();
  mountQuickDonate();
  mountMissingDonateLinks();
  mountAppealFilter();
  mountZakat();
  mountForms();
  mountShare();
  mountHero();
  mountReveals();
  mountThreads();
  mountStories();
  mountCounters();
  mountScrubWords();
  mountTabs();
  mountFilms();

  /* Then, on a desktop, the libraries — and the effects that use them. */
  await loadMotionLibraries();
  mountLenis();
  mountParallax();
  mountScrubZoom();
  mountMagnetic();

  /* Pictures loading change the page's height; tell ScrollTrigger. */
  window.addEventListener('load', () => window.ScrollTrigger?.refresh());

  /* Someone turns on "reduce motion", or plugs in a mouse, mid-visit. */
  ['(prefers-reduced-motion: reduce)', '(hover: none)', '(pointer: coarse)'].forEach((query) => {
    window.matchMedia(query).addEventListener('change', () => {
      if (richMotionAllowed()) mountLenis(); else destroyLenis();
    });
  });

  window.__hayaatReady = true;
}

/* Tell the safety net in the <head> that the script arrived. */
window.__hayaatLoaded = true;
start();
