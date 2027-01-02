// What the first page does when it is used: the set, the cheers, the year. Without this file the page is whole and
// still.
((d, h) => {
  const moves = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];

  // The set, with the three states the app has: a set, the rest after it, done.
  const box = $('.try'), band = $('.band', box), word = $('b', band), then = $('small', band), said = $('#said');
  const v = { kg: 45, reps: 10 }, REST = 120;
  let n = 1, sets = [], left = 0, tick;
  // The app's own steps: 2.5 kg from 10 kg up, 1 kg below (rust/core offer.rs).
  const step = (kg, up) => kg + (up ? (kg < 10 ? 1 : 2.5) : kg <= 10 ? -1 : -2.5);
  const words = (s) => `${s.kg} kg, ${s.reps} ${s.reps === 1 ? 'time' : 'times'}`;
  const show = () => {
    const rest = box.dataset.s === 'rest';
    $('#kg').textContent = v.kg;
    $('#reps').textContent = v.reps;
    $('#reps + small').textContent = v.reps === 1 ? 'time' : 'times';
    $$('.log span', box).forEach((e, i) => (e.textContent = sets[i] ? words(sets[i]) : i > sets.length ? '' : rest ? 'next' : 'now'));
    band.classList.toggle('quiet', rest);
    word.textContent = rest ? 'Skip' : 'Done';
    then.textContent = rest ? `Then set ${n} of 3` : words(v);
  };
  const clock = () => {
    $('#clock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    $('.rest-line i').style.transform = `scaleX(${left / REST})`;
  };
  const go = (say) => {
    clearInterval(tick);
    box.dataset.s = 'set';
    show();
    said.textContent = say;
  };
  for (const b of $$('.pm button')) {
    b.onclick = () => {
      const up = +b.dataset.by > 0;
      if (b.dataset.k === 'kg') v.kg = Math.min(300, Math.max(1, step(v.kg, up)));
      else v.reps = Math.min(99, Math.max(1, v.reps + (up ? 1 : -1)));
      show();
    };
  }
  band.onclick = () => {
    if (box.dataset.s === 'rest') return go(`Set ${n} of 3.`);
    sets.push({ ...v });
    if (n === 3) {
      // The app offers more weight when every set reached the times asked for, at one weight (rust/core progress.rs).
      const all = sets.every((s) => s.kg === v.kg && s.reps >= 10);
      $('#next').textContent = all ? `Next time: ${step(v.kg, true)} kg. You did all 10, three times.` : 'Next time your numbers are already filled in.';
      box.dataset.s = 'done';
      box.dataset.room = 'orange';
      said.textContent = '';
      return $('.fin h3').focus({ preventScroll: true });
    }
    n++;
    box.dataset.s = 'rest';
    left = REST;
    show();
    clock();
    said.textContent = `Set ${n - 1} saved: ${words(v)}. Rest, 2 minutes.`;
    tick = setInterval(() => (--left > 0 ? clock() : go(`Rest is over. Set ${n} of 3.`)), 1000);
  };
  $('.again').onclick = () => {
    n = 1;
    sets = [];
    box.removeAttribute('data-room');
    go('');
    band.focus({ preventScroll: true });
  };
  show();

  for (const b of $$('[data-cheer]')) {
    b.disabled = false;
    b.onclick = () => {
      $('#sent').textContent = `“${b.textContent}” sent. Your friend sees it between sets.`;
      for (const o of $$('.sent')) o.classList.remove('sent');
      b.classList.add('sent');
      setTimeout(() => b.classList.remove('sent'), 1400);
    };
  }

  // Another number of days starts its plans from the first.
  $('.days-pick').onchange = () => ($('.cards').scrollLeft = 0);

  if (!moves) return;
  /** Calls once, when this much of the element is in view. */
  const seen = (all, threshold, then) => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) io.unobserve(e.target), then(e.target);
    }, { threshold });
    for (const e of $$(all)) io.observe(e);
  };
  h.classList.add('moving');
  seen('[data-in]', 0.15, (e) => e.classList.add('in'));

  // The year is read into: its bars grow from January over most of a screen, and the number counts those shown.
  const bars = $$('.bars rect'), count = $('[data-count]'), chart = $('.bars');
  let shownBars = -1;
  const grow = () => {
    const top = chart.getBoundingClientRect().top;
    // A page opened part way down shows the year whole: bars that are there do not sink again.
    const p = shownBars < 0 && top < innerHeight ? 1 : (innerHeight - top) / (innerHeight * 0.25);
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
})(document, document.documentElement);
