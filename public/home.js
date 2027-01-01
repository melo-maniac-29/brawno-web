// The first page's movement that a style sheet cannot do alone. Without this file the page is whole and still.
((d, h) => {
  const moves = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  /** Calls once, when this much of the element is in view. */
  const seen = (all, threshold, then) => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) io.unobserve(e.target), then(e.target);
    }, { threshold });
    for (const e of d.querySelectorAll(all)) io.observe(e);
  };
  if (moves) {
    h.classList.add('moving');
    seen('[data-in]', 0.15, (e) => e.classList.add('in'));
    seen('[data-seen]', 0.6, (e) => e.classList.add('seen'));
    // The year is read into: its bars grow from January over most of a screen, and the number counts those shown.
    const bars = [...d.querySelectorAll('.bars rect')], count = d.querySelector('[data-count]'), chart = d.querySelector('.bars');
    let shownBars = -1;
    const grow = () => {
      const top = chart.getBoundingClientRect().top;
      // A page opened part way down shows the year whole: bars that are there do not sink again.
      const p = shownBars < 0 && top < innerHeight ? 1 : (innerHeight - top) / (innerHeight * 0.35);
      const n = Math.max(shownBars, Math.round(Math.min(1, Math.max(0, p)) * bars.length));
      if (n === shownBars) return;
      // Bars that arrive together still come one after the other.
      bars.forEach((bar, i) => {
        bar.style.transitionDelay = `${Math.max(0, i - Math.max(0, shownBars)) * 12}ms`;
        bar.classList.toggle('wait', i >= n);
      });
      shownBars = n;
      count.textContent = bars.slice(0, n).reduce((sum, bar) => sum + +bar.dataset.n, 0);
    };
    grow();
    addEventListener('scroll', grow, { passive: true });

    // The top bar leaves on the way down and returns on the way up; the pinned day keeps it.
    const bar = d.querySelector('header.site'), day = d.getElementById('day'), year = d.getElementById('year');
    let was = scrollY, asked;
    addEventListener('scroll', () => {
      if (asked) return;
      asked = requestAnimationFrame(() => {
        asked = 0;
        const at = scrollY, r = day.getBoundingClientRect(), n = year.getBoundingClientRect();
        bar.classList.toggle('away', at > was && at > 200 && !(r.top < 100 && r.bottom > innerHeight));
        bar.classList.toggle('night', n.top <= 0 && n.bottom > 80);
        was = at;
      });
    }, { passive: true });

    // The names move with the reading: the one in the middle follows how far the section has come.
    const names = d.querySelectorAll('.names input'), see = d.getElementById('first');
    let chosen;
    addEventListener('scroll', () => {
      const r = see.getBoundingClientRect(), past = (innerHeight - r.height) / 2 - r.top;
      // The second name while the section is in the middle, then one more for each third of a screen.
      const i = Math.max(0, Math.min(names.length - 1, 1 + Math.round(past / (innerHeight / 3))));
      if (r.bottom > 0 && r.top < innerHeight && i !== chosen && !see.contains(d.activeElement)) names[(chosen = i)].checked = true;
    }, { passive: true });

    // A finger can pull the names along.
    let from;
    see.addEventListener('pointerdown', (e) => (from = e.clientX), { passive: true });
    see.addEventListener('pointerup', (e) => {
      const at = [...names].findIndex((n) => n.checked), by = Math.abs(e.clientX - from) > 40 ? -Math.sign(e.clientX - from) : 0;
      if (by && names[at + by]) names[(chosen = at + by)].checked = true;
    }, { passive: true });

    // The example workout goes on, one round, while it is in view.
    const anu = d.querySelector('[data-now=anu]'), vishnu = d.querySelector('[data-now=vishnu]');
    let left = 47, shown = false;
    new IntersectionObserver(([e]) => (shown = e.isIntersecting)).observe(anu);
    const tick = setInterval(() => {
      if (!shown) return;
      left -= 1;
      vishnu.textContent = left > 0 ? `Rests, 0:${String(left).padStart(2, '0')}` : 'Set 3 of 3';
      if (left === 35) anu.textContent = 'Rests, leg press';
      if (left === 15) anu.textContent = 'Set 3 of 3, leg press';
      if (left <= 0) clearInterval(tick);
    }, 1000);
  }

  // A cheer rises beside Anu, and leaves.
  for (const b of d.querySelectorAll('[data-cheer]')) {
    b.addEventListener('click', () => {
      const word = d.createElement('span');
      word.className = 'cheer';
      word.textContent = b.textContent;
      d.querySelector('.who li').append(word);
      setTimeout(() => word.remove(), 1400);
    });
  }
})(document, document.documentElement);
