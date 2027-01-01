// The ready plans, chosen by days a week and where one trains. Radio buttons and CSS :has(), no script.
// data/plans.json is made from the app's plans by tool/sync-app.mjs.
import plans from '../../data/plans.json';
import { Lines } from './lines';

export const PLAN_COUNT = plans.length;

const DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const KINDS = [
  ['new', 'I am new to the gym'],
  ['lift', 'I already lift'],
  ['db', 'I have two dumbbells at home'],
  ['none', 'I have no equipment'],
  ['gentle', 'I want to start gently'],
] as const;

const kindOf = (p: (typeof plans)[number]) =>
  p.id.includes('steady') ? 'gentle' : p.place === 'dumbbells' ? 'db' : p.place === 'none' ? 'none' : p.id.endsWith('-start') ? 'new' : 'lift';

const DAYS = [1, 2, 3, 4, 5, 6];

export function Plans() {
  return (
    <section className="sec" id="plans" aria-labelledby="h-plans">
      <div className="head" data-in>
        <h2 className="display flow" id="h-plans">
          <span className="l">
            I have{' '}
            {DAYS.map((n) => (
              <span className={`dn n${n}`} key={n}>
                {n} {n === 1 ? 'day' : 'days'}
              </span>
            ))}{' '}
          </span>
          <Lines of={['a week.']} />
        </h2>
        <p>Even one is a start. Pick yours, and here is your week: what to do each day, and about how long it takes.</p>
      </div>
      <div className="choose">
        <div>
      <fieldset className="pick days-pick">
        <legend className="sr">Days a week</legend>
        {DAYS.map((n) => (
          <span key={n}>
            <input type="radio" name="days" id={`d${n}`} defaultChecked={n === 3} />
            <label htmlFor={`d${n}`}>
              {n}
              <span className="sr">{n === 1 ? ' day' : ' days'}</span>
            </label>
          </span>
        ))}
      </fieldset>
      <fieldset className="pick kinds-pick">
        <legend className="sr">Where you train</legend>
        {KINDS.map(([kind, name]) => (
          <span key={kind}>
            <input type="radio" name="kind" id={`k-${kind}`} defaultChecked={kind === 'new'} />
            <label htmlFor={`k-${kind}`}>{name}</label>
          </span>
        ))}
      </fieldset>
        </div>
      <div className="found">
        {plans.map((p) => (
          <article className={`choice d${p.days} ${kindOf(p)}`} key={p.id}>
            <h3>{p.title}</h3>
            {/* The radios come first, so that CSS alone can open the chosen day's list. */}
            <div className="week">
              {p.week.map((w, i) => (
                <input type="radio" className={`r${w.day}`} name={p.id} id={`${p.id}-${w.day}`} defaultChecked={i === 0} key={w.day} />
              ))}
              <ul className="days">
                {DAY.map((day, d) => {
                  const w = p.week.find((x) => x.day === d);
                  return w ? (
                    <li className={`on n${d}`} key={day}>
                      <label htmlFor={`${p.id}-${d}`}>
                        <i />
                        <b>{day.slice(0, 3)}</b>
                        <strong>{w.name}</strong>
                        <em>about {w.minutes} min</em>
                      </label>
                    </li>
                  ) : (
                    <li key={day}>
                      <i />
                      <b>{day.slice(0, 3)}</b>
                      <span className="sr">: rest</span>
                    </li>
                  );
                })}
              </ul>
              <div className="lists">
                {p.week.map((w) => (
                  <div className={`l${w.day}`} key={w.day}>
                    <h4>On {DAY[w.day]}</h4>
                    <ol>
                      {w.exercises.map((name, i) => (
                        <li key={i}>
                          <span>{name}</span> <span>{w.sets[i]}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}
        {KINDS.flatMap(([kind]) => {
          const has = DAYS.filter((n) => plans.some((p) => p.days === n && kindOf(p) === kind));
          return DAYS.filter((n) => !has.includes(n)).map((n) => {
            const near = has.reduce((best, h) => (Math.abs(h - n) < Math.abs(best - n) ? h : best));
            return (
              <p className={`choice none-ready ${kind} d${n}`} key={`${kind}${n}`}>
                There is no ready plan for {n} {n === 1 ? 'day' : 'days'} here. Try {near}, or make your own in the app.
              </p>
            );
          });
        })}
        <p className="choice about gentle d1 d2 d3 d4 d5 d6">
          For when you are unsure, or it has been a while. A chair, a wall and some floor are enough.
        </p>
      </div>
      </div>
      <div className="after">
        <p>{plans.length} plans come with the app. Swap any exercise, move any day, or bring your own.</p>
        <p className="small">No coach or doctor has checked these plans. If something hurts, stop.</p>
      </div>
    </section>
  );
}
