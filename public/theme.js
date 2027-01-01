// Light or dark as chosen on this device, set before the first paint, and the loader, once a visit. See PRIVACY.
((d, h) => {
  const q = /prefers-color-scheme:\s*(\w+)/, rules = [], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  for (const s of d.styleSheets) for (const r of s.cssRules) if (r.media && q.test(r.media.mediaText)) rules.push([r.media, r.media.mediaText]);
  h.classList.add('js');
  let t = localStorage.theme;
  const system = matchMedia('(prefers-color-scheme:dark)');
  const dark = () => (t ? t == 'dark' : system.matches);
  const paint = () => {
    for (const [m, was] of rules) m.mediaText = t ? (was.match(q)[1] == t ? 'all' : 'not all') : was;
    h.style.colorScheme = t || '';
    const will = `Switch to ${dark() ? 'light' : 'dark'}`;
    for (const b of d.querySelectorAll('[data-switch]')) {
      const words = b.querySelector('span');
      if (words) words.textContent = will;
      else b.setAttribute('aria-label', (b.title = will));
    }
    for (const m of d.querySelectorAll('meta[name=theme-color]')) {
      m.dataset.was ??= m.content;
      m.content = t ? getComputedStyle(h).getPropertyValue('--bg') : m.dataset.was;
    }
  };
  /** The whole page changes at once and softly, where the browser can. */
  const change = async (to) => {
    t = to;
    if (still || !d.startViewTransition) return paint();
    // The other pictures of the phones in view are fetched first, so that they change with the page.
    const coming = [...d.querySelectorAll(`.shot img.${dark() ? 'dark' : 'light'}`)].filter((i) => {
      const r = i.parentElement.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight;
    });
    await Promise.race([
      Promise.all(coming.map((i) => ((i.loading = 'eager'), i.decode().catch(() => {})))),
      new Promise((r) => setTimeout(r, 400)),
    ]);
    h.classList.add('theming');
    const turn = d.startViewTransition(paint);
    turn.ready.catch(() => {}); // a tab in the background skips the movement, not the change
    turn.finished.finally(() => h.classList.remove('theming'));
  };
  paint();
  system.addEventListener('change', paint);
  addEventListener('storage', (e) => e.key == 'theme' && change(e.newValue));

  addEventListener('DOMContentLoaded', () => {
    paint();
    for (const b of d.querySelectorAll('[data-switch]')) {
      b.hidden = false;
      b.onclick = () => change((localStorage.theme = dark() ? 'light' : 'dark'));
    }
    bar();
    menu();
  });

  // The bar: compact once one reads, gone on the way down and back on the way up, marking the part in view.
  const bar = () => {
    const top = d.querySelector('header.site'), nav = top.querySelector('.wrap > nav'), line = nav.querySelector('span');
    const links = [...nav.querySelectorAll('a')];
    const day = d.getElementById('day'), year = d.getElementById('year'), pinned = matchMedia('(min-width:64rem)');
    let was = scrollY, asked;
    const read = () => {
      asked = 0;
      const at = scrollY, held = !still && pinned.matches && day?.getBoundingClientRect(), n = year?.getBoundingClientRect();
      top.classList.toggle('stuck', at > 24);
      // The pinned day keeps the bar.
      top.classList.toggle('away', at > 200 && at >= was && (at > was || top.classList.contains('away')) && !(held && held.top < 100 && held.bottom > innerHeight));
      top.classList.toggle('night', !!n && n.top <= 0 && n.bottom > 80);
      was = at;
      let here;
      for (const a of links) {
        const r = d.getElementById(a.hash.slice(1))?.getBoundingClientRect();
        if (r && r.top < innerHeight * 0.4 && r.bottom > innerHeight * 0.4) here = a;
      }
      for (const a of links) a === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
      // The line is 100px wide as drawn, then moved and stretched under the word.
      if (here) line.style.transform = `translateX(${here.offsetLeft + 14}px) scaleX(${(here.offsetWidth - 28) / 100})`;
      line.style.opacity = here ? 1 : 0;
    };
    const ask = () => (asked ||= requestAnimationFrame(read));
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask, { passive: true });
    d.fonts.ready.then(ask);
    read();

    // One orange action at a time: the bar's button is quiet while the page shows its own.
    const get = top.querySelector('.k'), others = d.querySelectorAll('main .b.main'), shown = new Set();
    if (!get) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) shown[e.isIntersecting ? 'add' : 'delete'](e.target);
      get.classList.toggle('main', !shown.size);
    }, { rootMargin: '-64px 0px 0px' });
    for (const e of others) io.observe(e);
    if (!others.length) get.classList.add('main');
  };

  // The menu of a narrow screen. The browser opens it and closes it on Escape; this keeps the keyboard inside,
  // lets Back close it and takes its links.
  const menu = () => {
    const m = d.getElementById('menu'), open = d.querySelector('.menu-open');
    const behind = d.querySelectorAll('body > :not(header), header.site .wrap > :not(#menu)');
    const inert = (on) => behind.forEach((e) => (e.inert = on));
    let leaving;
    // Freed before it closes, so that the browser can hand the keyboard back to the button.
    m.addEventListener('beforetoggle', (e) => e.newState == 'closed' && inert(false));
    m.addEventListener('toggle', (e) => {
      if (e.newState == 'open') {
        m.querySelector('[popovertargetaction]').focus();
        inert(true);
        leaving = false;
        history.pushState({ menu: 1 }, '');
        return;
      }
      if (d.activeElement === d.body) open.focus({ preventScroll: true });
      if (!leaving && history.state?.menu) history.back();
    });
    addEventListener('popstate', () => m.matches(':popover-open') && m.hidePopover());
    m.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      leaving = true;
      m.hidePopover();
      // In place of the menu's own step.
      location.replace(a.href);
    });
  };

  // The loader, only when the first screen's letters take longer than this, and never again in the visit.
  if (still || location.pathname != '/' || sessionStorage.seen) return;
  sessionStorage.seen = 1;
  let done;
  const end = () => (done = 1, h.classList.remove('loading'));
  setTimeout(() => done || h.classList.add('loading'), 300);
  d.fonts.load('500 1em H').finally(end);
  for (const e of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(e, end, { passive: true });
})(document, document.documentElement);
