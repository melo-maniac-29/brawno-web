// Three pieces of the app's screens, drawn after the app's design (docs/design/week.html there). They are
// pictures: nothing in them can be pressed, and a screen reader hears the label.
const first = [
  ['Lat pulldown', '4 sets'],
  ['Machine seated cable row', '3 sets'],
  ['Dumbbell curl', '3 sets'],
] as const;

export function Today() {
  return (
    <div className="ui" role="img" aria-label="The Today screen: it is Wednesday, the workout is back and biceps. It starts with lat pulldown, machine seated cable row and dumbbell curl, and there is a Start button.">
      <div aria-hidden="true">
        <p className="small">Wednesday</p>
        <p className="t big">Back and biceps</p>
        <ul className="list">
          {first.map(([name, count]) => (
            <li key={name}>
              <span>{name}</span>
              <span className="small">{count}</span>
            </li>
          ))}
        </ul>
        <p className="small">and 3 more</p>
      </div>
      <span className="b" aria-hidden="true">
        Start
      </span>
    </div>
  );
}

const sets = [
  [1, '45 × 12', true],
  [2, '45 × 11', true],
  [3, '45 × 10', true],
  [4, '45 × 10', false],
] as const;

export function Sets() {
  return (
    <div className="ui sets" role="img" aria-label="A lat pulldown: three of four sets are ticked. Beside each set is what was lifted last time.">
      <div aria-hidden="true">
        <h3 className="t">Lat pulldown</h3>
        <div className="set head">
          <span>Set</span>
          <span>Last time</span>
          <span>kg</span>
          <span>Reps</span>
          <span />
        </div>
      </div>
      {sets.map(([n, last, done]) => (
        <div className={done ? 'set on' : 'set'} key={n} aria-hidden="true">
          <span>{n}</span>
          <span className="last">{last}</span>
          <span className="field">45</span>
          <span className="field">12</span>
          <span className="tick" />
        </div>
      ))}
    </div>
  );
}

export function Rest() {
  return (
    <div className="ui rest" role="img" aria-label="The rest timer counting down from one and a half minutes, with buttons for 15 seconds less, 15 more, and skip.">
      <div aria-hidden="true">
        <p className="small">Rest</p>
        <span className="t count" />
        <p className="keys">
          <span>−15 s</span>
          <span>+15 s</span>
          <span>Skip</span>
        </p>
      </div>
      <span className="bar" aria-hidden="true" />
    </div>
  );
}
