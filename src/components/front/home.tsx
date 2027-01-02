import { withText } from "../../../public/front/fee.js";
import type { FrontMedia, FrontView } from "@/lib/front/facts";
import { CallForm } from "./call-form";
import { Frame } from "./frame";
import { LEARN } from "./groups";
import { answers, FIRST, JOIN, LEAD, LED, PATIENT } from "./home-words";
import { Arrow, Lens, Tick } from "./icons";
import { Kavya } from "./kavya";
import { Photo } from "./photo";
import { firstOf, photoBase, PHOTOS, shows, WALL } from "./photos";
import { HEADLINE } from "./words";

/**
 * The homepage, in the order people know: the picture with the promise and four
 * places to go on the first screen, the short answers, you with a patient, the
 * class and its faces, two ways to join, what you learn, the app, Kavya, the
 * address. Server only: drawn to plain HTML in src/lib/front/render.ts. Every
 * part stands still and is whole from the start; where the browser can do it
 * alone, pictures settle by a few percent (styles/home.ts). Nothing waits for a
 * script to be seen.
 */
type V = { v: FrontView };

/** The first screen: the headline, one sentence, the ward in the dark wall, four places to go. */
function Door({ v }: V) {
  const door = firstOf("350");
  const base = photoBase();
  return (
    <section className={door ? "h-door" : "h-door h-plain"} aria-labelledby="title">
      <div className="h-say">
        <h1 id="title"><span>{HEADLINE[0]}</span> <span>{HEADLINE[1]}</span></h1>
        <p><span>{LEAD[0]}</span> <span>{LEAD[1]}</span></p>
      </div>
      {door ? (
        <div className="h-pic">
          {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the files are made in two sizes */}
          <img src={`${base}/${door}-l.webp`} srcSet={`${base}/${door}-s.webp 800w, ${base}/${door}-l.webp 1600w`} sizes="(min-width:1000px) max(72vw, 720px), (min-width:700px) 112vw, 160vw" width={1600} height={2133} alt={PHOTOS[door].alt} fetchPriority="high" decoding="sync" />
        </div>
      ) : (
        <dl className="h-lit">
          <div><dt>Start</dt><dd>{v.start ?? "Ask us for the next start"}</dd></div>
          <div><dt>In person</dt><dd>Real patients, in Ahmedabad</dd></div>
          <div><dt>Online</dt><dd>Live, every Saturday and Sunday</dd></div>
        </dl>
      )}
      <nav className="h-start" id="start" aria-label="Start here">
        <ul>{FIRST.map((x) => <li key={x.go}><a href={x.go}><b>{x.title}</b><span>{x.text}</span><Arrow /></a></li>)}</ul>
      </nav>
    </section>
  );
}

/** You with a patient: one photo, three lines. */
function Patients() {
  return (
    <section className="h-patients" id="patients" aria-labelledby="patients-title">
      <Photo id="600" sizes="(min-width:1000px) 50vw, 100vw" />
      <div>
        <h2 id="patients-title">In person</h2>
        <ul>{PATIENT.map((x) => <li key={x}>{x}</li>)}</ul>
        <a className="h-more" href="/psychology-internship">See a day with a patient<Arrow /></a>
      </div>
    </section>
  );
}

/** The groups of the syllabus, names only. The link to all of it takes the last place, so every row is full. */
function Learn() {
  return (
    <section className="h-learn" id="learn" aria-labelledby="learn-title">
      {["curriculum", "disorders", "in-depth"].map((id) => <span key={id} id={id} />)}
      <h2 id="learn-title">What you learn</h2>
      <ul>
        {LEARN.map((g) => <li key={g.id}><a href={`/syllabus#${g.id}`}>{g.title}</a></li>)}
        <li><a className="h-all" href="/syllabus">Open the syllabus<Arrow /></a></li>
      </ul>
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
      <h2 id="class-title">In class, you speak.</h2>
      <Photo id="772" className="h-wide" sizes="100vw" />
      {four.length > 1 ? <div className="h-four" data-n={four.length}>{four.map((id) => <Photo key={id} id={id} sizes={`(min-width:700px) ${Math.round(100 / four.length)}vw, 50vw`} />)}</div> : null}
      <div className="h-led"><p>{LED}</p><a className="h-more" href="/class">See our classes<Arrow /></a></div>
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
        <h2 id="students-title">No degree needed.</h2>
        <p>From 16. 30 to 60 in a batch.</p>
      </div>
      {wall.length ? (
        <figure className="h-wall" role="img" aria-label="Portraits of students in white coats, all smiling." style={{ "--few": few.cols, "--many": many.cols } as React.CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the files are made in two sizes */}
          {wall.map((id, i) => <img key={id} className={`${i < wall.length - few.over ? "" : "w-few "}${i < wall.length - many.over ? "" : "w-many"}`.trim() || undefined} src={`${at}/${id}-s.webp`} srcSet={`${at}/${id}-s.webp 320w, ${at}/${id}-l.webp 800w`} sizes="(min-width:1000px) 12vw, 25vw" width={800} height={1000} alt="" loading="lazy" decoding="async" />)}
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
      <h2 id="short-title">The short answers</h2>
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
      <h2 id="ways-title">Two ways to join</h2>
      <ul>
        {JOIN.map((x) => (
          <li key={x.id}>
            <a href={x.go}>
              <Photo id={x.photo} sizes="(min-width:700px) 48vw, 100vw" alt="" />
              <h3>{x.title}<Arrow /></h3>
            </a>
            <ul>{x.points.map((t) => <li key={t}><Tick />{t}</li>)}</ul>
          </li>
        ))}
      </ul>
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

/** The ward once more, and where it is: the quiet end. */
function Come({ v }: V) {
  return (
    <section className="h-come" id="ask" aria-labelledby="come-title">
      <Photo id="562" sizes="(min-width:1000px) 60vw, 100vw" />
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

/** Three real screens of the app, with a sample student. Files: public/front/app, from the preview (apps/mobile/scripts/preview-next.sh, `?as=student&scene=both`) at 390 x 844, 1.5 times. */
const SCREENS = [["today", "Today"], ["clinic", "Clinic"], ["practise", "Practise"]] as const;
function Platform() {
  return (
    <section className="h-app" id="app" aria-labelledby="app-title">
      <div>
        <h2 id="app-title">Everything in one app</h2>
        <p>iPhone, Android or laptop.</p>
      </div>
      <ul>
        {SCREENS.map(([file, name]) => (
          <li key={file}>
            {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page */}
            <img src={`/front/app/${file}.webp`} width={585} height={1266} alt={`The screen ${name}, with a sample student.`} loading="lazy" decoding="async" />
            <h3>{name}</h3>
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
      <Short v={v} />
      <Patients />
      <InClass />
      <Students media={media} />
      <Ways />
      <Learn />
      <Platform />
      <Call v={v} />
      <Come v={v} />
    </Frame>
  );
}
