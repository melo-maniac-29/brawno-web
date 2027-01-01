// Light or dark as chosen on this device, set before the first paint, and the loader, once a visit. See PRIVACY.
((d, h) => {
  const q = /prefers-color-scheme:\s*(\w+)/, rules = [], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  for (const s of d.styleSheets) for (const r of s.cssRules) if (r.media && q.test(r.media.mediaText)) rules.push([r.media, r.media.mediaText]);
  let t = localStorage.theme;
  const dark = () => (t ? t == 'dark' : matchMedia('(prefers-color-scheme:dark)').matches);
  const paint = () => {
    for (const [m, was] of rules) m.mediaText = t ? (was.match(q)[1] == t ? 'all' : 'not all') : was;
    h.style.colorScheme = t || '';
    for (const b of d.querySelectorAll('[data-switch]')) b.setAttribute('aria-pressed', dark());
    if (t) for (const m of d.querySelectorAll('meta[name=theme-color]')) m.content = getComputedStyle(h).getPropertyValue('--bg');
  };
  paint();
  addEventListener('DOMContentLoaded', () => {
    paint();
    for (const b of d.querySelectorAll('[data-switch]')) {
      b.hidden = false;
      b.onclick = () => {
        t = localStorage.theme = dark() ? 'light' : 'dark';
        const at = b.getBoundingClientRect();
        h.style.setProperty('--tx', at.x + at.width / 2 + 'px');
        h.style.setProperty('--ty', at.y + at.height / 2 + 'px');
        if (still || !d.startViewTransition) return paint();
        h.classList.add('theming');
        d.startViewTransition(paint).finished.finally(() => h.classList.remove('theming'));
      };
    }
  });
  addEventListener('click', (e) => e.target.closest('.menu a') && e.target.closest('.menu').hidePopover());
  // The loader, only when the first screen's letters take longer than this, and never again in the visit.
  if (still || location.pathname != '/' || sessionStorage.seen) return;
  sessionStorage.seen = 1;
  let done;
  const end = () => (done = 1, h.classList.remove('loading'));
  setTimeout(() => done || h.classList.add('loading'), 300);
  d.fonts.load('500 1em H').finally(end);
  for (const e of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(e, end, { passive: true });
})(document, document.documentElement);
