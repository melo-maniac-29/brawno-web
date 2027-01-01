// One day told by the clock. On a computer the list holds still while the page goes by: the moment one reads turns
// to ink, its words open and the phone shows it (app/globals.css, "The day"). Elsewhere all four are open.
import { Shot, type Screen } from './shot';

const DAY: [time: string, name: string, text: string, screen: Screen, alt: string][] = [
  ['18:05', 'I walk in and have no idea what to do.', 'Open Brawno and today is there: which exercises, how heavy last time, about how long.', 'today',
    'Today in the app: Back and biceps, each exercise with its sets and weight, and a Start button.'],
  ['18:07', 'What did I lift last time?', 'The weight and the times are already filled in. Lifted something else? Change it, then tap Done.', 'set',
    'One set of the lat pulldown: 45 kg, 10 times, with buttons for less and more and a Done button.'],
  ['18:08', 'How long do I wait now?', 'Put the phone down. It tells you when to go again, and nothing hurries you.', 'rest',
    'A rest in the app: the time left, and the next set.'],
  ['18:47', 'Was that any good?', 'You see what you did, what you lifted for the first time, and what comes next.', 'done',
    'After a workout: what was new today and what comes next.'],
];

export const Day = () => (
  <section className="story" id="day" aria-label="A day with Brawno">
    <div className="stage">
      <div className="dayhead">
        <p>A day with Brawno</p>
        <p className="count" aria-hidden="true">
          {DAY.map(([time], i) => (
            <span key={time}>
              {i + 1} of {DAY.length}
            </span>
          ))}
        </p>
      </div>
      <ol className="moments">
        {DAY.map(([time, name, text, screen, alt], i) => (
          <li className="moment" key={time}>
            <div className="row">
              <a className="time" href={`#m${i + 1}`}>
                {time}
              </a>
              <h2 className="display flow">
                <span className="l">{name}</span>
              </h2>
              <p className="text">{text}</p>
            </div>
            <Shot screen={screen} alt={alt} />
          </li>
        ))}
      </ol>
    </div>
    {DAY.map(([time], i) => (
      <span className="mark" id={`m${i + 1}`} key={time} />
    ))}
  </section>
);
