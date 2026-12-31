// The released app's screens, drawn in HTML after pictures of them. They are pictures: nothing in them can be
// pressed, and a screen reader hears the label. Sizes inside are in em, so a screen scales as one piece.
import type { ReactNode } from 'react';

function Screen({ kind, label, children }: { kind: string; label: string; children: ReactNode }) {
  return (
    <div className={`screen ${kind}`} role="img" aria-label={label}>
      <div className="app" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

const Top = ({ undo }: { undo?: boolean }) => (
  <p className="top">
    <i className="chevron" />
    {undo && <b>Undo</b>}
    <span>1 of 6</span>
  </p>
);

export function Today() {
  return (
    <Screen kind="today" label="The Today screen. It is Wednesday, the workout is back and biceps: warm-up, 6 exercises and a stretch, about 55 minutes. There is a Start button.">
      <p className="strip">
        <i className="did">Mon</i>
        <i className="now">Wed</i>
        <i>Fri</i>
      </p>
      <p className="t title">Back and biceps</p>
      <p>Warm-up, 6 exercises, stretch</p>
      <p className="small">About 55 min</p>
      <p className="foot">
        <span className="key main">Start</span>
        <b>See the exercises</b>
      </p>
      <p className="tabs">
        <b>Today</b>
        <span>Plans</span>
        <span>Exercises</span>
        <span>You</span>
      </p>
    </Screen>
  );
}

export function Lift({ set = 1 }: { set?: 1 | 2 }) {
  return (
    <Screen kind="lift" label={`A lat pulldown, set ${set} of 3: 47.5 kilograms, 10 reps. Last time it was 45 kilograms. There are buttons for less and more, and one Done button.`}>
      <Top />
      <p className="t name">Lat pulldown</p>
      <p className="bars">
        <i className={set === 2 ? 'did' : 'now'} />
        <i className={set === 2 ? 'now' : ''} />
        <i />
        <span>Set {set} of 3</span>
      </p>
      <p className="how">Take the bar, hands wide, then sit with your thighs under the pads. Pull it to your upper chest, then return slowly.</p>
      <p className="amount">
        <b className="t kg" />
        <small>kg</small>
        <span className="step">−</span>
        <span className="step">+</span>
      </p>
      <p className="amount">
        <b className="t reps" />
        <small>reps</small>
        <span className="step">−</span>
        <span className="step">+</span>
      </p>
      <p className="small">Last time 45 kg: 10, 10, 10</p>
      <p>
        <b>10 every time. Try 2.5 kg more.</b>
      </p>
      <p className="foot">
        <span className="links-row">
          <b>How to</b>
          <b>Machine taken?</b>
        </span>
        <span className="key main">Done</span>
      </p>
    </Screen>
  );
}

export function Rest() {
  return (
    <Screen kind="rest" label="The rest screen. A large clock counts down from one and a half minutes. Next is set 3 of 3, 47.5 kilograms and 10 reps. There are buttons for 30 seconds more and to go now.">
      <span className="ground" />
      <Top undo />
      <p className="small">Rest</p>
      <p className="t clock" />
      <p className="small">Next, set 3 of 3</p>
      <p className="t next">47.5 kg, 10 reps</p>
      <p className="foot">
        <span className="amount did-reps">
          <span>
            <span className="small">You did</span>
            <b>10 reps</b>
          </span>
          <span className="step">−</span>
          <span className="step">+</span>
        </span>
        <span className="pair">
          <span className="key">+30 s</span>
          <span className="key">Go now</span>
        </span>
      </p>
    </Screen>
  );
}

export function Done() {
  return (
    <Screen kind="done" label="The last screen. All done: 17 sets in 52 minutes. There is a Finish button.">
      <Top undo />
      <p className="t title">All done</p>
      <p>17 sets in 52 min</p>
      <p className="foot">
        <span className="key main">Finish</span>
        <b>Add an exercise</b>
      </p>
    </Screen>
  );
}
