// The released app's screens, drawn in HTML after pictures of them. They are pictures: nothing in them can be
// pressed, and a screen reader hears the label. The hero shows one as a phone's screen; the story makes each the
// whole stage.
import type { ReactNode } from 'react';

function Picture({ kind, label, children }: { kind: string; label: string; children: ReactNode }) {
  return (
    <div className={kind} role="img" aria-label={label}>
      <div className="app" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

const Bars = ({ set }: { set: 1 | 2 }) => (
  <p className="bars">
    <i className={set === 2 ? 'did' : 'now'} />
    <i className={set === 2 ? 'now' : ''} />
    <i />
    <span>Set {set} of 3</span>
  </p>
);

const Amounts = () => (
  <>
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
  </>
);

/** The hero's: few words, large. */
export function Lift() {
  return (
    <Picture kind="screen" label="A lat pulldown, set 1 of 3: 47.5 kilograms, 10 reps. Last time it was 45 kilograms. There are buttons for less and more, and one Done button.">
      <p className="t name">Lat pulldown</p>
      <Bars set={1} />
      <Amounts />
      <p className="last-time">Last time 45 kg</p>
      <span className="key main">Done</span>
    </Picture>
  );
}

export function TodayStage() {
  return (
    <Picture kind="stage" label="The Today screen. It is Wednesday, the workout is back and biceps: warm-up, 6 exercises and a stretch, about 55 minutes. There is a Start button.">
      <p className="daybox">
        <span>Wednesday</span>
        <b className="t">Back and biceps</b>
      </p>
      <p className="foot">
        <span>6 exercises, about 55 min</span>
        <span className="key main">Start</span>
      </p>
    </Picture>
  );
}

export function LiftStage() {
  return (
    <Picture kind="stage" label="A lat pulldown, set 2 of 3: 47.5 kilograms, 10 reps. There are buttons for less and more, and one Done button.">
      <p className="t name">Lat pulldown</p>
      <Bars set={2} />
      <Amounts />
      <span className="key main">Done</span>
    </Picture>
  );
}

export function RestStage() {
  return (
    <Picture kind="stage" label="The rest screen. A large clock counts down from one and a half minutes. Next is set 3 of 3, 47.5 kilograms and 10 reps. There are buttons for 30 seconds more and to go now.">
      <p className="t clock" />
      <p className="next">Next: 47.5 kg, 10 reps</p>
      <p className="pair">
        <span className="key">+30 s</span>
        <span className="key main">Go now</span>
      </p>
    </Picture>
  );
}

export function DoneStage() {
  return (
    <Picture kind="stage" label="The last screen. All done: 17 sets in 52 minutes. There is a Finish button.">
      <p className="t all">All done</p>
      <p>17 sets in 52 min</p>
      <span className="key main">Finish</span>
    </Picture>
  );
}
