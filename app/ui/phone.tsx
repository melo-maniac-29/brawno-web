// The app's screens, drawn in HTML. Each is a picture: nothing in it can be pressed, and a screen reader hears the
// label. Sizes inside are in em, so a phone scales as one piece. The clock, weight and numbers move in CSS.
import type { ReactNode } from 'react';

function Phone({ kind, label, children }: { kind: string; label: string; children: ReactNode }) {
  return (
    <div className="phone" role="img" aria-label={label}>
      <div className={`ph ${kind}`} aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

const Tick = () => (
  <svg className="tick" viewBox="0 0 24 24">
    <path d="M5 13l4.5 4.500L19 7" />
  </svg>
);

/** The sky at the top of a screen: a sun and two hills. */
const Sky = () => (
  <div className="sky">
    <i className="sun" />
    <svg viewBox="0 0 360 100" preserveAspectRatio="none">
      <path className="h1" d="M0 50C40 30 80 20 130 35S210 75 260 45 320 5 360 20V100H0z" />
      <path className="h2" d="M0 75C50 45 90 55 140 68S230 85 280 62 340 50 360 55V100H0z" />
    </svg>
  </div>
);

/** Monday to Sunday. Wednesday is today, or done as well. */
const Week = ({ done }: { done?: boolean }) => (
  <p className="wk">
    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
      <span key={i}>
        <i className={i === 0 || (i === 2 && done) ? 'x' : i === 2 ? 't' : i === 4 ? 'p' : 'o'}>{(i === 0 || (i === 2 && done)) && <Tick />}</i>
        {day}
      </span>
    ))}
  </p>
);

const Row = ({ name, sub, value }: { name: string; sub: string; value: string }) => (
  <p className="row">
    <span>
      {name}
      <small>{sub}</small>
    </span>
    <b>{value}</b>
  </p>
);

/** The four places of the app, with the sun of Today. */
const Tabs = () => (
  <p className="tabs">
    {[
      ['Today', 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2'],
      ['Plans', 'M4 4h16v16H4zM8 9h1M12 9h4M8 12h1M12 12h4M8 15h1M12 15h4'],
      ['Exercises', 'M4 8l4-4M6 6l12 12M16 20l4-4'],
      ['You', 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8M5 20c0-6 14-6 14 0'],
    ].map(([name, d], i) => (
      <span className={i ? undefined : 'on'} key={name}>
        <i>
          <svg viewBox="0 0 24 24">
            <path d={d} />
          </svg>
        </i>
        {name}
      </span>
    ))}
  </p>
);

export function Today() {
  return (
    <Phone kind="p-today" label="The app’s first screen. Wednesday: back and biceps, with the weight to lift beside each exercise, 6 exercises, about 55 minutes, and a Start button.">
      <Sky />
      <div className="head">
        <Week />
        <p className="title">Back and biceps</p>
      </div>
      <div className="body">
        <Row name="Lat pulldown" sub="3 sets of 10" value="45 kg" />
        <Row name="Seated cable row" sub="3 sets of 10" value="40 kg" />
        <Row name="Dumbbell curl" sub="3 sets of 12" value="10 kg" />
        <p className="quiet">6 exercises, about 55 min</p>
        <span className="key">Start</span>
        <p className="under">Something else</p>
        <Tabs />
      </div>
    </Phone>
  );
}

export function OneSet() {
  return (
    <Phone kind="p-set" label="One set of the lat pulldown: 47.5 kilograms, 10 times. Last time it was 45 kilograms, 10 times in every set, so it suggests 47.5. There are buttons for less and more, How to do it, Machine taken, and a Done button.">
      <div className="body">
        <p className="bar">
          <span>⌄</span>
          <span>1 of 6</span>
        </p>
        <p className="name">Lat pulldown</p>
        <p className="sets">
          <span className="one">
            <span className="was" />
            <span className="is" />
          </span>
          <span className="nxt" />
          <span />
          <b className="settext">
            <span className="was">Set 1 of 3</span>
            <span className="is">Set 2 of 3</span>
          </b>
        </p>
        <div className="amount">
          <p className="num">
            <span className="roll">
              <span>
                <span>45</span>
                <span>47.5</span>
              </span>
            </span>
            <small>kg</small>
          </p>
          <p className="rounds">
            <i>−</i>
            <i>+</i>
          </p>
        </div>
        <div className="amount">
          <p className="num">
            10<small>times</small>
          </p>
          <p className="rounds">
            <i>−</i>
            <i>+</i>
          </p>
        </div>
        <p className="quiet">Last time 45 kg: 10, 10, 10</p>
        <p>
          <b>10 every time. Try 47.5 kg.</b>
        </p>
        <p className="words-row">
          <b>How to do it</b>
          <b>Machine taken?</b>
        </p>
        <span className="key">Done</span>
      </div>
    </Phone>
  );
}

export function Rest() {
  return (
    <Phone kind="p-rest" label="The rest screen. A sun goes down behind hills while a clock in it counts down. Next is set 3 of 3: 47.5 kilograms, 10 times. There are buttons for 30 more seconds and to skip the rest, and Undo.">
      <Sky />
      <p className="bar">
        <span>⌄ Undo</span>
        <span>1 of 6</span>
      </p>
      <p className="clock" />
      <div className="body">
        <p>Next, set 3 of 3</p>
        <p className="next">47.5 kg, 10 times</p>
        <p className="pair">
          <span className="key">+30 seconds</span>
          <span className="key">Skip rest</span>
        </p>
      </div>
    </Phone>
  );
}

export function Done() {
  return (
    <Phone kind="p-done" label="Done. Back and biceps, 47 minutes, 17 sets. Your best so far: lat pulldown 47.5 kilograms. Next, Friday: legs, 50 minutes.">
      <Sky />
      <div className="head">
        <p className="title big">Done</p>
        <p>
          Back and biceps, <span className="count minutes" /> min
        </p>
      </div>
      <div className="body">
        <p className="quiet">
          <span className="count sets-done" /> sets
        </p>
        <p className="said">Your best so far</p>
        <Row name="Lat pulldown" sub="10 times" value="47.5 kg" />
        <p className="said">Next</p>
        <p>Friday: Legs, 50 min</p>
        <p className="words-row">
          <b>Add a note</b>
          <b>Fix a mistake</b>
        </p>
        <p className="words-row">
          <b>Share a picture</b>
        </p>
        <span className="key">Close</span>
      </div>
    </Phone>
  );
}
