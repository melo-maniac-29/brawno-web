// The ready plans, chosen by days a week and where one trains. Radio buttons and CSS :has(), no script.
// data/plans.json is made from the app's plans by tool/sync-app.mjs.
import plans from '../../data/plans.json';

export const PLAN_COUNT = plans.length;

const DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const KINDS = [
  ['lift', 'I already lift'],
  ['new', 'New to the gym'],
  ['db', 'Two dumbbells at home'],
  ['none', 'No equipment'],
  ['gentle', 'Gentle start'],
] as const;

const kindOf = (p: (typeof plans)[number]) =>
  p.id.includes('steady') ? 'gentle' : p.place === 'dumbbells' ? 'db' : p.place === 'none' ? 'none' : p.id.endsWith('-start') ? 'new' : 'lift';

const DAYS = [1, 2, 3, 4, 5, 6];

export function Choose() {
  return (
    <div className="choose">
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
      <div className="found">
        {plans.map((p) => (
          <article className={`choice d${p.days} ${kindOf(p)}`} key={p.id}>
            <h3>{p.title}</h3>
            <ul>
              {p.week.map((w) => (
                <li key={w.day}>
                  <b>{DAY[w.day]}</b>
                  <strong>{w.name}</strong>
                  <ol>
                    {w.exercises.map((name, i) => (
                      <li key={i}>{name}</li>
                    ))}
                  </ol>
                  <em>About {w.minutes} min</em>
                </li>
              ))}
            </ul>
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
          For when you are unsure, or it has been a while. A chair, a wall and a kitchen counter are enough.
        </p>
      </div>
    </div>
  );
}
