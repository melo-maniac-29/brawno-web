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
    // The number counts up as the year's bars grow.
    seen('[data-count]', 0.6, (e) => {
      const end = +e.textContent, from = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - from) / 900);
        e.textContent = Math.round(end * t);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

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
      const r = see.getBoundingClientRect(), t = (innerHeight * 0.75 - r.top) / r.height;
      const i = Math.max(1, Math.min(names.length - 1, 1 + Math.floor(t * (names.length - 1))));
      if (t > 0 && t < 1 && i !== chosen && !see.contains(d.activeElement)) names[(chosen = i)].checked = true;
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
