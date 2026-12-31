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
    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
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

export function Today() {
  return (
    <Phone kind="p-today" label="The app’s first screen. Wednesday: back and biceps, 6 exercises, about 55 minutes, with the weight of last time beside each, and a Start button.">
      <Sky />
      <div className="head">
        <Week />
        <p className="title">Back and biceps</p>
        <p>6 exercises, about 55 min</p>
      </div>
      <div className="body">
        <Row name="Lat pulldown" sub="3 sets of 10" value="45 kg" />
        <Row name="Seated cable row" sub="3 sets of 10" value="40 kg" />
        <Row name="Dumbbell curl" sub="3 sets of 12" value="10 kg" />
        <p className="quiet">and 3 more</p>
        <span className="key">Start</span>
        <p className="tabs">
          <b>Today</b>
          <span>Plans</span>
          <span>Exercises</span>
          <span>You</span>
        </p>
      </div>
    </Phone>
  );
}

export function OneSet() {
  return (
    <Phone kind="p-set" label="One set of the lat pulldown: 47.5 kilograms, 10 times. Last time it was 45 kilograms. Last time: 45 kilograms, 10 times in every set, so it suggests 47.5. The first set is ticked. There are round buttons for less and more, and a Done button.">
      <div className="body">
        <p className="bar">
          <span>1 of 6</span>
          <span>All exercises</span>
        </p>
        <p className="name">Lat pulldown</p>
        <p className="quiet">Hands wide, thighs under the pads. Pull the bar to your upper chest, then let it back slowly.</p>
        <div className="lasttime">
          <p>Last time</p>
          <p className="three-sets">
            <span>45 × 10</span>
            <span>45 × 10</span>
            <span>45 × 10</span>
          </p>
          <p>
            <b>10 every time. Try 47.5 kg.</b>
          </p>
        </div>
        <p className="sets">
          <span className="one">
            <span className="was">Set 1</span>
            <span className="is">
              <Tick />
              47.5 × 10
            </span>
          </span>
          <span className="nxt">Set 2</span>
          <span>Set 3</span>
        </p>
        <div className="amount">
          <div>
            <p className="num">
              <span className="roll">
                <span>
                  <span>45</span>
                  <span>47.5</span>
                </span>
              </span>
            </p>
            <p className="quiet">kg, last time 45</p>
          </div>
          <p className="rounds up">
            <i>+</i>
            <i>−</i>
          </p>
        </div>
        <div className="amount">
          <div>
            <p className="num small">10</p>
            <p className="quiet">times, last time 10</p>
          </div>
          <p className="rounds">
            <i>−</i>
            <i>+</i>
          </p>
        </div>
        <span className="key">Done</span>
        <p className="words-row">
          <b>How to do it</b>
          <b>Machine taken?</b>
        </p>
      </div>
    </Phone>
  );
}

export function Rest() {
  return (
    <Phone kind="p-rest" label="The rest screen. A sun goes down behind hills while a clock counts down. Next is set 3 of 3: 47.5 kilograms, 10 times. There are buttons for 30 seconds more and to skip the rest.">
      <Sky />
      <p className="bar">
        <span>Rest</span>
        <span>Undo</span>
      </p>
      <p className="clock" />
      <div className="body">
        <p>Next, set 3 of 3</p>
        <p className="next">47.5 kg, 10 times</p>
        <p className="pair">
          <span className="key">30 seconds more</span>
          <span className="key">Skip rest</span>
        </p>
      </div>
    </Phone>
  );
}

export function Done() {
  return (
    <Phone kind="p-done" label="Done. Back and biceps: 47 minutes, 17 sets and 2 new bests. Lat pulldown 47.5 kilograms, before 45. Legs come next, on Friday.">
      <Sky />
      <div className="head">
        <Week done />
        <p className="title big">Done.</p>
        <p>Back and biceps</p>
      </div>
      <div className="body">
        <p className="counts">
          <span>
            <b className="count minutes" />
            minutes
          </span>
          <span>
            <b className="count sets-done" />
            sets
          </span>
          <span>
            <b className="count bests" />
            new bests
          </span>
        </p>
        <Row name="Lat pulldown" sub="before 45 kg" value="47.5 kg" />
        <Row name="Dumbbell curl" sub="before 9 kg" value="10 kg" />
        <Row name="Legs" sub="Next, on Friday" value="50 min" />
        <span className="key">Close</span>
      </div>
    </Phone>
  );
}
