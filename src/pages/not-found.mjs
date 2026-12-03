/* The page shown for an address that doesn't exist. */

import { icon } from '../lib/html.mjs';

export default function notFound() {
  return {
    path: '/404',
    title: 'Page not found',
    noindex: true,
    body: `
<section class="shell section section--air has-pattern">
  <span class="label">404</span>
  <h1 class="display-2" style="margin-top:12px">This page couldn't be <em>found</em>.</h1>
  <p class="lead" style="margin-top:var(--space-1)">It may have moved, or the link may be mistyped. These will help:</p>
  <p class="fd-row" style="margin-top:var(--space-2)">
    <a class="btn" href="/">Home ${icon('arrow')}</a>
    <a class="btn btn--ghost" href="/appeals">Our appeals</a>
  </p>
</section>`,
  };
}
