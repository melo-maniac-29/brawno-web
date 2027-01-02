// The ready plans by days a week. Radio buttons and CSS :has(), no script. data/plans.json and the pictures are
// made from the app's plans by tool/sync-app.mjs.
import plans from '../../data/plans.json';

const DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAYS = [1, 2, 3, 4, 5, 6];

const PLACES: Record<string, string> = { gym: 'Gym', dumbbells: 'Dumbbells', none: 'No equipment' };

const lasts = (p: (typeof plans)[number]) => Math.round(p.week.reduce((sum, w) => sum + w.minutes, 0) / p.week.length / 5) * 5;

export const Plans = () => (
  <section className="sec" id="plans" aria-labelledby="h-plans">
    <div className="head" data-in>
      <h2 className="display" id="h-plans">
        How many days have you got?
      </h2>
      <p>
        One is enough to start. Pick a ready plan, take one a friend made, or change it until it’s yours. Missed a day? It is
        offered again on the next free one.
      </p>
    </div>
    <fieldset className="days-pick">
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
    <ul className="cards" tabIndex={0} aria-label="Plans for the days you picked">
      {plans.map((p) => (
        <li className={`card d${p.days}`} key={p.id}>
          <p className="pics" aria-hidden="true">
            {p.pictures.map((id) => (
              <img src={`/img/ex/${id}.webp`} alt="" width={144} height={144} loading="lazy" key={id} />
            ))}
          </p>
          <h3 className="display">{p.title}</h3>
          <p>
            {PLACES[p.place]} · {p.days} {p.days === 1 ? 'day' : 'days'} · {lasts(p)} min
          </p>
          <details>
            <summary>What’s in it</summary>
            {p.week.map((w) => (
              <div key={w.day}>
                <h4>
                  {DAY[w.day]}: {w.name}
                </h4>
                <ul>
                  {w.exercises.map((name, i) => (
                    <li key={i}>
                      <span>{name}</span> <span>{w.sets[i]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </details>
        </li>
      ))}
    </ul>
    <p className="small">
      {plans.length} plans come with the app. No coach or doctor has checked them. If something hurts, stop.
    </p>
  </section>
);
