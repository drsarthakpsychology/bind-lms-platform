import { withText } from "../../../public/front/fee.js";
import type { FrontMedia, FrontView } from "@/lib/front/facts";
import { CallForm } from "./call-form";
import { Frame } from "./frame";
import { LEARN } from "./groups";
import { Seats } from "./home-seats";
import { answers, HOOK, JOIN, LED, SESSION } from "./home-words";
import { Arrow, Lens } from "./icons";
import { Kavya } from "./kavya";
import { Photo } from "./photo";
import { firstOf, photoBase, PHOTOS, shows, WALL } from "./photos";
import { HEADLINE } from "./words";

/**
 * The homepage is one story to scroll through, "your first patient": the door,
 * a question to answer, one session step by step, what you learn, the class,
 * short answers, two ways to join, Kavya, the ward again. One big thing on
 * each screen. Server only: drawn to plain HTML in src/lib/front/render.ts.
 * Movement: styles/home.ts (MOVES) and public/front/home.js. Without a script,
 * or for people who want less movement, it is a still and complete page.
 */
type V = { v: FrontView };

/** The first screen: the dark corridor and the lit ward. Scrolling walks through the door into the light. */
function Door({ v }: V) {
  // The styles know where the door of this very picture is.
  const door = firstOf("350");
  const base = photoBase();
  const say = (
    <div className="h-say">
      <h1 id="title"><span>{HEADLINE[0]}</span> <span>{HEADLINE[1]}</span></h1>
      <p>{LED}</p>
    </div>
  );
  if (!door)
    return (
      <section className="h-door h-plain" aria-labelledby="title">
        {say}
        <dl className="h-lit">
          <div><dt>Start</dt><dd>{v.start ?? "Ask us for the next start"}</dd></div>
          <div><dt>In person</dt><dd>Real patients, in Ahmedabad</dd></div>
          <div><dt>Online</dt><dd>Live, every Saturday and Sunday</dd></div>
        </dl>
      </section>
    );
  return (
    <section className="h-door" data-see="pin" aria-labelledby="title">
      <div className="h-stage">
        <div className="h-walk">
          {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the files are made in two sizes */}
          <img src={`${base}/${door}-l.webp`} srcSet={`${base}/${door}-s.webp 800w, ${base}/${door}-l.webp 1600w`} sizes="max(75vh, min(100vw, 190vh))" width={1600} height={2133} alt={PHOTOS[door].alt} fetchPriority="high" decoding="async" />
        </div>
        <div className="h-light" />
        {say}
        <a className="h-cue" href="#hook">Come in<Arrow /></a>
      </div>
    </section>
  );
}

/** Something to do. The choice is a plain radio button: styles show the answer, no script needed. Without a script all three answers stand there. */
function Hook() {
  return (
    <section className="h-hook" id="hook" aria-labelledby="hook-title">
      <h2 id="hook-title"><span>{HOOK.first}</span> <b>{HOOK.ask}</b></h2>
      <div>
        <fieldset>
          <legend>{HOOK.note}</legend>
          {HOOK.ways.map((x, i) => <label key={x.say}><input type="radio" name="ask" value={i} /><span>{x.say}</span></label>)}
        </fieldset>
        <div className="h-back" role="status">
          {HOOK.ways.map((x) => <p key={x.say}><i>{x.say} </i>{x.back}</p>)}
        </div>
        <a className="h-now" href="#session">{HOOK.on}<Arrow /></a>
      </div>
    </section>
  );
}

/** Stands still while one scrolls: six short steps, and the seats change with each. When one is corrected, the room turns blue: the one blue moment of the page. */
function Session() {
  return (
    <section className="h-session" id="session" data-see="pin" data-steps={SESSION.length} data-step="1" aria-labelledby="session-title">
      <div className="h-pin">
        <h2 id="session-title">One session, in person</h2>
        <Seats />
        <ol>{SESSION.map((x) => <li key={x.title}><h3>{x.title}</h3><p>{x.text}</p></li>)}</ol>
        <div className="h-count" aria-hidden="true">{SESSION.map((x) => <i key={x.title} />)}</div>
      </div>
    </section>
  );
}

/** The big groups of the syllabus; the one in the middle of the screen lights up. Disorders stand only inside them, on /syllabus. */
function Learn() {
  return (
    <section className="h-learn" id="learn" aria-labelledby="learn-title">
      {["curriculum", "disorders", "in-depth"].map((id) => <span key={id} id={id} />)}
      <h2 id="learn-title">What you learn</h2>
      <ul>{LEARN.map((g) => <li key={g.id}><a href={`/syllabus#${g.id}`}><h3><span>{g.title}</span></h3><p>{g.line}</p></a></li>)}</ul>
      <a className="h-more" href="/syllabus">Open the syllabus<Arrow /></a>
    </section>
  );
}

/** As many columns as fill every row, also when somebody was taken out. `over`: so many of the last ones are left out where no number of columns fits. */
export function columns(n: number, wish: readonly number[]): { cols: number; over: number } {
  const can = wish.filter((c) => c <= n);
  const cols = can.length ? can.reduce((a, b) => (n % b < n % a ? b : a)) : Math.max(1, n);
  return { cols, over: n % cols };
}

/** What students do, before who they are. Nothing to swipe, nobody is hidden. */
const SPEAK = ["758", "592", "386", "614"] as const;
function InClass() {
  const four = SPEAK.filter((id) => shows(id));
  return (
    <section className="h-class" aria-labelledby="class-title">
      <h2 id="class-title" data-see=""><span>In class,</span> <span>you speak.</span></h2>
      <div className="h-deep" data-see=""><Photo id="772" sizes="(max-width:699px) 180vw, 115vw" /></div>
      {four.length > 1 ? <div className="h-four" data-n={four.length}>{four.map((id) => <div key={id} data-see=""><Photo id={id} sizes="(min-width:1000px) 30vw, 56vw" /></div>)}</div> : null}
      <a className="h-more" href="/class">See our classes<Arrow /></a>
    </section>
  );
}

function Students({ media }: { media: FrontMedia }) {
  const all = WALL.filter((id) => shows(id));
  // Two faces are no wall.
  const wall = all.length > 2 ? all : [];
  const few = columns(wall.length, [4, 5, 3]);
  const many = columns(wall.length, [8, 7, 5, 6]);
  const at = photoBase();
  return (
    <section className="h-students" aria-labelledby="students-title">
      <div className="h-studentsSay">
        <h2 id="students-title">In person, five in a group. <span>30 to 60 in your batch.</span></h2>
        <p>No degree needed. From 16, with no upper age limit.</p>
      </div>
      {wall.length ? (
        <figure className="h-wall" role="img" aria-label="Portraits of students in white coats, all smiling." style={{ "--few": few.cols, "--many": many.cols } as React.CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the files are made in two sizes */}
          {wall.map((id, i) => <img key={id} data-see="" className={`${i < wall.length - few.over ? "" : "w-few "}${i < wall.length - many.over ? "" : "w-many"}`.trim() || undefined} style={{ "--a": i % few.cols, "--b": i % many.cols } as React.CSSProperties} src={`${at}/${id}-s.webp`} srcSet={`${at}/${id}-s.webp 320w, ${at}/${id}-l.webp 800w`} sizes="(min-width:1000px) 12.500vw, 25vw" width={800} height={1000} alt="" loading="lazy" decoding="async" />)}
        </figure>
      ) : null}
      {media.words.length ? (
        <div className="h-said">
          <h3>What students say</h3>
          {media.words.slice(0, 3).map((w) => (
            <figure key={w.id}>
              {w.words.map((x) => <div key={x.question}><p>{x.question}</p><blockquote>{x.text}</blockquote></div>)}
              {w.name ? <figcaption>{w.name}</figcaption> : null}
            </figure>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function Short({ v }: V) {
  return (
    <section className="h-short" id="faq" aria-labelledby="short-title">
      <h2 id="short-title" className="sr">The short answers</h2>
      <ul>
        {answers(v).map((x) => (
          <li key={x.q}>
            {x.ids.map((id) => <span key={id} id={id} />)}
            <a href={x.href}><h3>{x.q}</h3><p>{x.a}</p><Arrow /></a>
          </li>
        ))}
      </ul>
      <a className="h-more h-else" href="/questions" data-menu="find"><Lens />Ask something else</a>
    </section>
  );
}

function Ways() {
  return (
    <section className="h-ways" id="ways" aria-labelledby="ways-title">
      <h2 id="ways-title" className="sr">Two ways to join</h2>
      {JOIN.map((x) => (
        <a key={x.id} href={x.go}>
          <Photo id={x.photo} sizes="(min-width:700px) 80vw, 120vw" alt="" />
          <div><h3>{x.title}</h3><p>{x.text}</p><Arrow /></div>
        </a>
      ))}
    </section>
  );
}

function Call({ v }: V) {
  return (
    <section className="h-call" id="call" aria-labelledby="call-title">
      <div className="h-callSay">
        <span id="apply" />
        <h2 id="call-title">Shall we call you?</h2>
        <Kavya v={v} text="He answers you himself." />
      </div>
      <CallForm v={v} />
    </section>
  );
}

/** The ward once more, from further away: the quiet end. */
function Come({ v }: V) {
  return (
    <section className="h-come" id="ask" data-see="" aria-labelledby="come-title">
      <Photo id="562" sizes="max(100vw, 160vh)" />
      <div>
        <h2 id="come-title">Come and look first.</h2>
        <p>A short visit is free.</p>
        {v.address ? <address>{v.address}</address> : null}
        <p className="h-comeGo">
          <a target="_blank" rel="noopener" href={withText(v.whatsapp, "Hi VIBHA, I want to visit you before I decide. My name is ")}>Ask for a visit</a>
          {v.address ? <a target="_blank" rel="noopener" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`VIBHA School of Psychology, ${v.address}`)}`}>Open the map</a> : null}
        </p>
      </div>
    </section>
  );
}

/** Three real screens of the platform, with a sample student (src/app/blocks-fixture). Files: public/front/app. */
const SCREENS = [["today", "Today", "Your next patient day, class and task."], ["clinic", "Clinic", "Your days, your cases, your leave."], ["practise", "Practise", "Cases and quizzes."]] as const;
function Platform() {
  return (
    <section className="h-app" id="app" aria-labelledby="app-title">
      <div className="in">
        <h2 id="app-title">Everything in one app</h2>
        <p>iPhone, Android or laptop.</p>
      </div>
      <ul>
        {SCREENS.map(([file, name, text]) => (
          <li key={file}>
            {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page */}
            <img src={`/front/app/${file}.webp`} width={585} height={1266} alt={`The screen ${name}, with a sample student.`} loading="lazy" decoding="async" />
            <h3>{name}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Home({ v, media }: V & { media: FrontMedia }) {
  return (
    <Frame v={v} path="/">
      <Door v={v} />
      <Hook />
      <Session />
      <Learn />
      <InClass />
      <Students media={media} />
      <Short v={v} />
      <Platform />
      <Ways />
      <Call v={v} />
      <Come v={v} />
    </Frame>
  );
}
