// The ready plans, chosen by days a week and where one trains. Radio buttons and CSS :has(), no script.
// data/plans.json is made from the app's plans by tool/sync-app.mjs.
import plans from '../../data/plans.json';

export const PLAN_COUNT = plans.length;

const DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const KINDS = [
  ['lift', 'Already lifting'],
  ['new', 'New to the gym'],
  ['db', 'Two dumbbells'],
  ['none', 'No equipment'],
  ['gentle', 'Gentle start'],
] as const;

const kindOf = (p: (typeof plans)[number]) =>
  p.id.includes('steady') ? 'gentle' : p.place === 'dumbbells' ? 'db' : p.place === 'none' ? 'none' : p.id.endsWith('-start') ? 'new' : 'lift';

const DAYS = [1, 2, 3, 4, 5, 6];
const listed = (all: number[]) => (all.length > 1 ? `${all.slice(0, -1).join(', ')} or ${all.at(-1)}` : `${all[0]}`);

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
                  <span>
                    {w.first.join(', ')}
                    {w.more > 0 && ` and ${w.more} more`}
                  </span>
                  <em>About {w.minutes} min</em>
                </li>
              ))}
            </ul>
          </article>
        ))}
        {KINDS.map(([kind, name]) => {
          const has = DAYS.filter((n) => plans.some((p) => p.days === n && kindOf(p) === kind));
          const not = DAYS.filter((n) => !has.includes(n));
          return (
            <p className={`choice none-ready ${kind} ${not.map((n) => `d${n}`).join(' ')}`} key={kind}>
              {name} has ready plans for {listed(has)} {has.length === 1 && has[0] === 1 ? 'day' : 'days'} a week. Pick {has.length > 1 ? 'one of those' : 'that'}, or make your own.
            </p>
          );
        })}
      </div>
    </div>
  );
}
