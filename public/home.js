// What the first page does when it is used: the set, the week, the cheers, the year. Without this file the page is
// whole and still.
((d, h) => {
  const moves = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // This week's dates, Monday first, from the visitor's own clock. Today is the ink square.
  const now = new Date(), today = (now.getDay() + 6) % 7;
  for (const e of $$('[data-date]')) e.textContent = new Date(now.getFullYear(), now.getMonth(), now.getDate() - today + +e.dataset.date).getDate();
  for (const e of $$('[data-day]')) e.classList.toggle('now', +e.dataset.day === today);

  // The set, with the three states the app has: a set, the rest after it, done. The first Done opens the black
  // room; the third turns the screen orange.
  const hero = $('.hero'), band = $('.band.do'), word = $('b', band), then = $('small', band), said = $('#said');
  const v = { kg: 45, reps: 10 }, REST = 120;
  let n = 1, sets = [], left = 0, tick;
  // The app's own steps: 2.5 kg from 10 kg up, 1 kg below (rust/core offer.rs).
  const step = (kg, up) => kg + (up ? (kg < 10 ? 1 : 2.5) : kg <= 10 ? -1 : -2.5);
  const kg = (x) => `${x} kg`, times = (x) => `${x} ${x === 1 ? 'time' : 'times'}`;
  const room = (name) => {
    name ? (hero.dataset.room = name) : hero.removeAttribute('data-room');
    dispatchEvent(new Event('room')); // the top bar follows (public/theme.js)
  };
  const show = () => {
    const rest = hero.dataset.s === 'rest';
    $('#kg').textContent = v.kg;
    $('#reps').textContent = v.reps;
    $('#reps + small').textContent = v.reps === 1 ? 'time' : 'times';
    $$('.log li').forEach((li, i) => {
      const s = sets[i];
      $('span', li).textContent = s ? `${kg(s.kg)}, ${times(s.reps)}, done` : i === sets.length ? (rest ? 'next' : 'now') : '';
    });
    $('[data-no]').textContent = rest ? `Rest before set ${n}` : `Set ${n} of 3`;
    band.classList.toggle('quiet', rest);
    word.textContent = rest ? 'Skip rest' : 'Done';
    then.textContent = rest ? `Then set ${n} of 3` : !sets.length ? 'Try it: one set, as the app shows it' : n < 3 ? 'Then rest 2:00' : 'The last set';
  };
  const clock = () => {
    $('#clock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    $('.rest-line i').style.transform = `scaleX(${left / REST})`;
  };
  const go = (say) => {
    clearInterval(tick);
    hero.dataset.s = 'set';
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
    if (hero.dataset.s === 'rest') return go(`Set ${n} of 3.`);
    sets.push({ ...v });
    // Further down, Today has what was just lifted.
    $('[data-kg]').textContent = kg(v.kg);
    $('[data-mine]').textContent = `You, just now: ${times(v.reps)}`;
    $('[data-mine]').hidden = false;
    if (n === 3) {
      // The app offers more weight when every set reached the times asked for, at one weight (rust/core progress.rs).
      const all = sets.every((s) => s.kg === v.kg && s.reps >= 10);
      $('#next').textContent = all ? `Next time: ${kg(step(v.kg, true))}. You did all 10, three times.` : 'Next time your numbers are already filled in.';
      $('#all').textContent = sets.reduce((sum, s) => sum + s.reps, 0);
      $('#heaviest').textContent = Math.max(...sets.map((s) => s.kg));
      $$('.did span').forEach((e, i) => (e.textContent = `${kg(sets[i].kg)}, ${times(sets[i].reps)}`));
      hero.dataset.s = 'done';
      show();
      room('orange');
      said.textContent = '';
      return $('.fin h2').focus({ preventScroll: true });
    }
    n++;
    hero.dataset.s = 'rest';
    left = REST;
    show();
    clock();
    room('black');
    said.textContent = `Set ${n - 1} saved: ${kg(v.kg)}, ${times(v.reps)}. Rest, 2 minutes.`;
    tick = setInterval(() => (left--, clock(), left <= 0 && go(`Rest is over. Set ${n} of 3.`)), 1000);
  };
  $('.again').onclick = () => {
    n = 1;
    sets = [];
    $('[data-mine]').hidden = true;
    go('');
    room('');
    band.focus({ preventScroll: true });
  };
  show();

  // The week: a workout one cannot go to moves to the next empty day.
  const week = $('.week7'), says = $('.says'), first = says.innerHTML, start = week.innerHTML;
  const empty = (li) => !li.classList.contains('planned');
  /** "Can't go" only where an empty day follows. */
  const offer = () => $$('li', week).forEach((li, i, days) => $('button', li) && ($('button', li).hidden = !days.slice(i + 1).some(empty)));
  offer();
  week.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const days = $$('li', week), i = days.indexOf(b.parentElement), to = days.slice(i + 1).find(empty), j = days.indexOf(to);
    const what = $('.what', days[i]), was = what.getBoundingClientRect(), name = what.firstChild.data;
    const from = (what.dataset.from ??= DAYS[i]);
    // The note of a day left earlier goes to the day left now.
    const gone = $('.gone', to) ?? d.createElement('span');
    gone.className = 'gone';
    gone.textContent = `${name}, not done`;
    to.append(what, b);
    days[i].append(gone);
    if (!$('em', what)) what.append(d.createElement('em'));
    $('em', what).textContent = `from ${from}`;
    b.setAttribute('aria-label', `I can’t go on ${DAYS[j]}`);
    days[i].classList.remove('planned');
    to.classList.add('planned');
    offer();
    const is = what.getBoundingClientRect();
    if (moves) what.animate([{ transform: `translate(${was.left - is.left}px,${was.top - is.top}px)` }, { transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.6,0,.2,1)' });
    says.innerHTML = `<span>${name} is on ${DAYS[j]} now. The app says: <b>You can still do ${from}’s workout.</b></span><button type="button">Start the week again</button>`;
    (b.hidden ? $('button', says) : b).focus({ preventScroll: true });
  };
  says.onclick = (e) => {
    if (!e.target.closest('button')) return;
    week.innerHTML = start;
    says.innerHTML = first;
    offer();
    $('button:not([hidden])', week).focus({ preventScroll: true });
  };

  // A cheer rises beside Anu, and leaves.
  for (const b of $$('[data-cheer]')) {
    b.disabled = false;
    b.onclick = () => {
      const cheer = d.createElement('span');
      cheer.className = 'cheer';
      cheer.textContent = b.textContent;
      $('.who li').append(cheer);
      $('#sent').textContent = `“${b.textContent}” sent. Anu sees it between sets.`;
      b.classList.add('sent');
      setTimeout(() => (cheer.parentNode.removeChild(cheer), b.classList.remove('sent')), 1400);
    };
  }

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

  // The example workout goes on, one round, while it is in view.
  const anu = $('[data-now=anu]'), vishnu = $('[data-now=vishnu]');
  let rests = 47, shown = false;
  new IntersectionObserver(([e]) => (shown = e.isIntersecting)).observe(anu);
  const round = setInterval(() => {
    if (!shown) return;
    rests -= 1;
    vishnu.textContent = rests > 0 ? `Rests, 0:${String(rests).padStart(2, '0')}` : 'Set 3 of 3';
    if (rests === 35) anu.textContent = 'Rests, leg press';
    if (rests === 15) anu.textContent = 'Set 3 of 3, leg press';
    if (rests <= 0) clearInterval(round);
  }, 1000);
})(document, document.documentElement);
