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
    if (t) for (const m of d.querySelectorAll('meta[name=theme-color]')) m.content = getComputedStyle(h).getPropertyValue('--top');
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
  if (still || location.pathname != '/' || sessionStorage.seen) return;
  sessionStorage.seen = 1;
  h.classList.add('loading');
  const end = (now) => {
    if (!h.classList.contains('loading')) return;
    const go = () => h.classList.remove('loading');
    if (now === true || !d.startViewTransition) return go();
    h.classList.add('arriving');
    d.startViewTransition(go).finished.finally(() => h.classList.remove('arriving'));
  };
  setTimeout(end, 950);
  for (const e of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(e, () => end(true), { passive: true });
})(document, document.documentElement);
