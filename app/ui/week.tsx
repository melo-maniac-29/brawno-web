// The app's week: seven slanted blocks, Monday to Sunday. A shared plan draws the same one (server/plan.ts).
export type Day = { state?: 'has' | 'has done' | 'has now'; name?: string };

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function Week({ days, kind = 'home' }: { days: Day[]; kind?: 'home' | 'small' }) {
  return (
    <ol className={`week ${kind}`}>
      {DAYS.map((day, i) => {
        const { state, name } = days[i] ?? {};
        return (
          <li key={day} className={state ?? ''}>
            <div className="block" aria-hidden="true">
              {state === 'has done' && <span className="done-mark" />}
              {state === 'has now' && <small>Today</small>}
              {name && <b>{name}</b>}
            </div>
            <span className="day-name" aria-hidden="true">
              <span className="long">{day.slice(0, 3)}</span>
              <span className="short">{day[0]}</span>
            </span>
            <span className="sr">
              {day}: {name ?? 'rest'}
              {state === 'has done' && ', done'}
              {state === 'has now' && ', today'}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** The example week of the home page. */
export const EXAMPLE: Day[] = [{ state: 'has done', name: 'Chest and shoulders' }, {}, { state: 'has now', name: 'Back and biceps' }, {}, { state: 'has', name: 'Legs' }, {}, {}];
