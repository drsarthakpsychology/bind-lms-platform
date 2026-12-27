import { DISORDERS, MEDICINES, MODULES, MSE, THERAPIES } from "@/components/home/content";
import { APP_SCREENS, ASK_INSTEAD, CASE_STEPS, COUNTS, MODULE_MORE, TRY } from "./learn-words";
import { artSize } from "./step-art";
import { LINKS } from "./words";
import type { FrontView } from "@/lib/front/facts";

/**
 * "What will I learn?", one week, one case, the app, and one question to try.
 * Nothing here needs a script: tiles are <details>, and what one steps through
 * are radio buttons. Pictures come when somebody is near.
 */
const slug = (x: string) => x.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const and = (x: string) => x.replace(/ & /g, " and ");
const points = (x: string) => x.split(/\s*\u00b7\s*/).filter(Boolean);
/** "(Parent) The school calls" is said by a parent. */
const said = (x: string) => { const m = x.match(/^\((.+?)\)\s*(.*)$/); return m ? { text: m[2]!, by: `, says the ${m[1]!.toLowerCase()}` } : { text: x, by: "" }; };

function Art({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  const [w, h] = artSize(name);
  // eslint-disable-next-line @next/next/no-img-element -- a drawing made by our own code, on a plain HTML page
  return <img src={`/api/front/art/${name}.svg`} width={w} height={h} alt={alt} loading="lazy" decoding="async" className={className} />;
}

function Tile({ i }: { i: number }) {
  const m = MODULES[i]!;
  const x = MODULE_MORE[i]!;
  return (
    <details className="tile" name="module">
      <summary>
        <Art name={`m-${i + 1}`} />
        <h4>{x.short}</h4>
      </summary>
      <div className="tile-in">
        <p className="tile-t">{m.title.replace(" (throughout)", "")}</p>
        <p>{points(m.text).map((p) => p.replace("?", "")).join(", ")}.</p>
        <p className="tile-e"><b>For example</b> {x.example}</p>
        <details className="tile-q">
          <summary><span><b>Try it</b> {x.ask}</span><em>Show the answer</em></summary>
          <p>{x.answer}</p>
        </details>
      </div>
    </details>
  );
}

/** Names as one big piece of type: they are to be read, not pressed. */
const Wall = ({ items }: { items: readonly string[] }) => (
  <ul className="wall">{items.map((x) => <li key={x}>{x}</li>)}</ul>
);

export function Learn() {
  const n = [
    { n: MODULES.length, t: "modules in the full training" },
    { n: COUNTS.cases, t: "practice cases in our app" },
    { n: COUNTS.disorders, t: "disorders to look up" },
    { n: COUNTS.medicines, t: "medicines explained" },
  ];
  return (
    <section className="s s-learn" id="learn" aria-labelledby="learn-title">
      <div className="in">
        <div className="learn-top">
          <h2 id="learn-title">What will I learn?</h2>
          <p className="big">To talk with a patient, to see what is going on, and to plan what helps. How much of it you do depends on your hours.</p>
        </div>
        <ul className="nums">
          {n.map((x) => <li key={x.t}><b>{x.n}</b><span>{x.t}</span></li>)}
        </ul>
        <h3>Tap a tile to look inside</h3>
        <div className="tiles">{MODULES.map((m, i) => <Tile key={m.n} i={i} />)}</div>

        <h3>What people say, and what you ask</h3>
        <ul className="shelf" tabIndex={0} aria-label="Disorders. Swipe to see more.">
          {DISORDERS.map((d) => {
            const s = said(d.says);
            return (
              <li key={d.name}>
                <a href={`${LINKS.syllabus}#${slug(d.name)}`}>
                  <Art name={`d-${slug(d.name)}`} />
                  <strong>{and(d.name)}</strong>
                  <q>{s.text}</q>{s.by ? <span className="soft">{s.by.replace(/^, says/, "Said by")}</span> : null}
                  <span className="ask"><b>You ask</b> {ASK_INSTEAD[d.name] ?? d.ask}</span>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="soft">These people are invented.</p>

        <div className="walls" role="group" tabIndex={0} aria-label="The interview, the therapies and the medicines">
          <div className="wl-a"><h3>{MSE.length} things you look at while you talk</h3><Wall items={MSE.map((x) => x.title)} /></div>
          <div className="wl-b"><h3>{THERAPIES.length} therapies, and how to combine them</h3><Wall items={THERAPIES.map((x) => x.name)} /></div>
          <div className="wl-c"><h3>{MEDICINES.length} groups of medicines, and what to watch for</h3><Wall items={MEDICINES.map((x) => x.group)} /><p>You do not prescribe. You learn to notice, and to tell the psychiatrist.</p></div>
        </div>
        <a className="more" href={LINKS.syllabus}>See the whole syllabus</a>
      </div>
    </section>
  );
}

const Sun = () => <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden><g stroke="#10131f" strokeWidth="3.5" strokeLinecap="round"><circle cx="24" cy="24" r="10" fill="#ffd35c" /><path d="M24 4v5M24 39v5M4 24h5M39 24h5M10 10l3.5 3.5M34.500 34.500 38 38M10 38l3.500-3.500M34.500 13.500 38 10" /></g></svg>;
const Moon = () => <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden><path d="M33 31C20 33 14 20 21 9 8 11 5 28 15 36c8 6 18 2 18-5Z" fill="#e9ecff" stroke="#10131f" strokeWidth="3.5" strokeLinejoin="round" /></svg>;

export function Week({ v }: { v: FrontView }) {
  const from = (t?: string) => (t ? ` from ${t}` : "");
  return (
    <section className="s s-week" id="week" aria-labelledby="week-title">
      <div className="in">
        <h2 id="week-title">What does one week look like?</h2>
        <div className="week">
          <input type="radio" name="week" id="wk-person" defaultChecked className="pick" />
          <input type="radio" name="week" id="wk-online" className="pick" />
          <div className="week-pick"><label htmlFor="wk-person">In person</label><label htmlFor="wk-online">Online</label></div>
          <div className="week-grid">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <b key={d} className="day">{d}</b>)}
            <div className="wk wk-am"><Sun /><p><strong>Patients in the morning{from(v.sessions?.morning)}</strong>with your group of five</p></div>
            <div className="wk wk-pm"><Moon /><p><strong>or in the evening{from(v.sessions?.evening)}</strong>You choose what suits your college.</p></div>
            <div className="wk wk-home"><Art name="w-home" /><p><strong>At home, when you like</strong>Practice cases, recordings and your task for the week</p></div>
            <div className="wk wk-end"><p><strong>Live discussion</strong>from 8 am onwards</p></div>
            <div className="wk wk-all"><p>In the app on any day: practice cases, recordings, your tasks</p></div>
          </div>
          <p className="week-n wk-p">How many patient days you have depends on your hours.</p>
          <p className="week-n wk-o">You do not meet patients online. Want to visit? Ask us, and we try to make it possible.</p>
        </div>
      </div>
    </section>
  );
}

export function OneCase() {
  const last = CASE_STEPS.length;
  return (
    <section className="s s-case" id="case" aria-labelledby="case-title">
      <div className="in">
        <div className="case-top">
          <h2 id="case-title">One case, from start to finish</h2>
          <p>A man of 32. He is invented.</p>
        </div>
        <div className="walk">
          {CASE_STEPS.map((x, i) => <input key={x.title} type="radio" name="walk" id={`walk-${i + 1}`} defaultChecked={i === 0} className="pick" aria-label={`Step ${i + 1}: ${x.title}`} />)}
          <div className="walk-nav" aria-hidden>{CASE_STEPS.map((x, i) => <label key={x.title} htmlFor={`walk-${i + 1}`}>{i + 1}</label>)}</div>
          <div className="walk-all">
            {CASE_STEPS.map((x, i) => (
              <div key={x.title} className="walk-p">
                <Art name={`case-${i + 1}`} />
                <div>
                  <h3>{x.title}</h3>
                  {"talk" in x ? x.talk.map(([w, t]) => <p key={t} className={`say ${w === "You" ? "me" : "he"}`}><b>{w}</b> {t}</p>) : null}
                  {"text" in x ? <p>{x.text}</p> : null}
                  {i + 1 < last ? <label className="btn btn-blue" htmlFor={`walk-${i + 2}`}>Next</label> : <a className="more" href={`${LINKS.how}`}>See how the clinic works</a>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function App() {
  return (
    <section className="s s-app" id="app" aria-labelledby="app-title">
      <div className="in">
        <div className="app-top">
          <h2 id="app-title">Our app goes with you</h2>
          <p className="big">Your days, your cases, your papers and {COUNTS.cases} invented patients to practise with.</p>
        </div>
        <ul className="phones" tabIndex={0} aria-label="Four pages of our app. Swipe to see more.">
          {APP_SCREENS.map((x) => (
            <li key={x.file}>
              {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the file is already small */}
              <span className="phone"><img src={`/front/app/${x.file}.webp`} width={540} height={1080} alt={x.alt} loading="lazy" decoding="async" /></span>
              <strong>{x.title}</strong>
              <span>{x.text}</span>
            </li>
          ))}
        </ul>
        <p className="soft">These are pages of the app itself. The names and days in them are invented.</p>
      </div>
    </section>
  );
}

export function TryOne() {
  return (
    <section className="s s-try" id="try" aria-labelledby="try-title">
      <div className="in">
        <h2 id="try-title">Try one now</h2>
        <form className="try">
          {TRY.answers.map((x, i) => <input key={x.text} type="radio" name="try" id={`try-${i + 1}`} className="pick" aria-label={x.text} aria-describedby={`try-then-${i + 1}`} />)}
          <div className="try-pic"><Art name="try-ask" className="f0" />{TRY.answers.map((x, i) => <Art key={x.text} name={x.good ? "try-good" : "try-bad"} className={`f${i + 1}`} />)}</div>
          <div className="try-q">
            <p>{TRY.who}</p>
            <p className="try-says">{TRY.says}</p>
            <h3>{TRY.ask}</h3>
            {TRY.answers.map((x, i) => (
              <div key={x.text} className="try-a">
                <label htmlFor={`try-${i + 1}`}>{x.text}</label>
                <p id={`try-then-${i + 1}`} className={x.good ? "yes" : "no"}><b>{x.good ? "Good" : "Not yet"}</b> {x.then}</p>
              </div>
            ))}
          </div>
        </form>
        <a className="more" href={`${LINKS.free}#games`}>More to try, free</a>
      </div>
    </section>
  );
}
