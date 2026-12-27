import { withText } from "../../../public/front/fee.js";
import type { FrontMedia, FrontView } from "@/lib/front/facts";
import { CallForm } from "./call-form";
import { Frame, MenuButton } from "./frame";
import { Arrow, Lens } from "./icons";
import { messageOf, page } from "./menu";
import { Photo } from "./photo";
import { firstOf, photoBase, PHOTOS, shows, WALL } from "./photos";
import { Ticks } from "./parts";
import { HEADLINE, LEAD, WAYS } from "./words";

/**
 * The homepage: door, short answers, students, two ways to join, call form,
 * come and look. Server only: drawn to plain HTML in src/lib/front/render.ts.
 */
type V = { v: FrontView };
const word = (href: string) => page(href)!.word;

/** One row of the blue sign at the foot of the first picture. */
const Sign = ({ href, line, door }: { href: string; line: string; door?: boolean }) => (
  <a href={href} data-door={door ? "" : undefined}><b>{word(href)}</b><span>{line}</span><Arrow /></a>
);

/** The first screen: the dark corridor, the lit ward. Without a picture the lit doorway holds the first facts. */
function Door({ v }: V) {
  // 350, not 349: the sign stays readable and on a small phone one still sees the class. The styles know where its door is.
  const door = firstOf("350");
  const base = photoBase();
  return (
    <section className={`h-door${door ? "" : " h-plain"}`} aria-labelledby="title">
      <div className="h-say">
        <h1 id="title"><span>{HEADLINE[0]}</span> <span>{HEADLINE[1]}</span></h1>
        <p>{LEAD}</p>
      </div>
      {door ? (
        <a className="h-pic" href="/psychology-internship" data-door="" tabIndex={-1}>
          {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the files are made in two sizes */}
          <img src={`${base}/${door}-l.webp`} srcSet={`${base}/${door}-s.webp 800w, ${base}/${door}-l.webp 1600w`} sizes="(min-width:1000px) 72vw, 160vw" width={1600} height={2133} alt={PHOTOS[door].alt} fetchPriority="high" decoding="async" />
        </a>
      ) : (
        <dl className="h-lit">
          <div><dt>Start</dt><dd>{v.start ?? "Ask us for the next start"}</dd></div>
          <div><dt>In person</dt><dd>Weekdays, from {v.sessions.morning} or from {v.sessions.evening}</dd></div>
          <div><dt>Online</dt><dd>Live, every Saturday and Sunday</dd></div>
          <div><dt>Hours</dt><dd>90 to 400 and more. You choose.</dd></div>
        </dl>
      )}
      <nav className="h-signs" aria-label="Start here">
        <Sign href="/fees" line="Your exact fee, before you decide" />
        <Sign href="/psychology-internship" line="In person, you interview them" door />
        <Sign href="/certificate" line="With a letter for your college" />
        <MenuButton><b>Menu</b><span>All pages, with search</span></MenuButton>
      </nav>
    </section>
  );
}

/** `ids`: old addresses such as /#faculty still lead to the right answer. */
const answers = (v: FrontView): { q: string; a: string; href: string; ids: string[] }[] => [
  { q: "What does it cost?", a: "It depends on your college, your hours, and in person or online. You get your exact fee on WhatsApp before you decide.", href: "/fees", ids: ["fees"] },
  { q: "Will I only watch?", a: "No. In person, two of you interview the patient, all five agree on a plan, and a psychiatrist corrects it.", href: "/psychology-internship", ids: ["patients", "programme"] },
  { q: "Will my college accept it?", a: "So far, our students\u2019 colleges have accepted our letter. Ask yours before you pay.", href: "/certificate", ids: ["college"] },
  { q: "Can I join online?", a: "Yes, the live discussions every weekend. Patients are in person only.", href: "/online", ids: ["online"] },
  { q: "When does it start?", a: v.full ? `${v.start}. Ask for the next one.` : `${v.start ? `${v.start}. ` : "Ask us for the next start. "}In person on weekdays, from ${v.sessions.morning} or from ${v.sessions.evening}.${v.seats ? ` ${v.seats}.` : ""}`, href: "/fees#dates", ids: ["week"] },
  { q: "How many hours?", a: "From 90 to 400 and more. 180 hours take about 3 months.", href: "/certificate", ids: ["hours"] },
  { q: "Who corrects me?", a: "In person, a psychiatrist. Dr. Sarthak Dave, MD Psychiatry, leads the teaching.", href: "/doctors", ids: ["doctors", "faculty"] },
  { q: "Is it safe?", a: "In person, you are always in a group, never alone with a patient. There is a page to send to your parents.", href: "/parents", ids: ["safe"] },
  { q: "What will I learn?", a: "18 modules, from the first interview to your final portfolio.", href: "/syllabus", ids: ["learn", "curriculum", "disorders", "in-depth"] },
];

function Short({ v }: V) {
  return (
    <section className="h-short in" id="faq" aria-labelledby="short-title">
      <h2 id="short-title">The short answers</h2>
      <ul>
        {answers(v).map((x) => (
          <li key={x.q}>
            {x.ids.map((id) => <span key={id} id={id} />)}
            <a href={x.href}><h3>{x.q}</h3><span>{x.a}</span><em>{word(x.href.split("#")[0]!)}<Arrow /></em></a>
          </li>
        ))}
      </ul>
      <a className="h-else" href="/questions" data-menu="find"><Lens />Ask something else</a>
    </section>
  );
}

/** As many columns as fill every row, also when somebody was taken out. */
export const columns = (n: number, wish: readonly number[]) => wish.find((c) => n % c === 0) ?? wish[0]!;

function Students({ v, media }: V & { media: FrontMedia }) {
  const wall = WALL.filter((id) => shows(id));
  const at = photoBase();
  return (
    <section className={`h-students${wall.length ? "" : " h-bare"}`} aria-labelledby="students-title">
      <div className="in h-studentsSay">
        <h2 id="students-title">Five in your group. <span>30 to 60 in your batch.</span></h2>
        <div>
          <p>Most of our students are women. You need no degree and no experience, and there is no upper age limit. You must be 16 or over.</p>
          {v.workshops ? <p className="counts">More than {v.workshops.toLocaleString("en-IN")} students came to our <span className="p-keep">4-hour</span> workshops.</p> : null}
          {v.trained ? <p className="counts">{v.trained.toLocaleString("en-IN")} {v.trained === 1 ? "student" : "students"} on our platform.</p> : null}
        </div>
      </div>
      {wall.length ? (
        <figure className="h-wall" role="img" aria-label="Portraits of students in white coats, all smiling." style={{ "--few": columns(wall.length, [4, 5, 3]), "--many": columns(wall.length, [8, 7, 5, 6]) } as React.CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element -- plain HTML page, and the files are made in two sizes */}
          {wall.map((id) => <img key={id} src={`${at}/${id}-s.webp`} srcSet={`${at}/${id}-s.webp 320w, ${at}/${id}-l.webp 800w`} sizes="(min-width:1000px) 12.500vw, 25vw" width={800} height={1000} alt="" loading="lazy" decoding="async" />)}
        </figure>
      ) : null}
      {media.words.length ? (
        <div className="in h-said">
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

function Ways() {
  return (
    <section className="h-ways in" id="ways" aria-labelledby="ways-title">
      <h2 id="ways-title">Two ways to join</h2>
      <div>
        {WAYS.map((x) => (
          <div key={x.id}>
            <h3>{x.title}</h3>
            <Ticks items={x.has} />
            {x.not ? <p>{x.not}</p> : null}
            <a className="p-go" href={x.go}>{word(x.go)}</a>
          </div>
        ))}
      </div>
    </section>
  );
}

function Call({ v }: V) {
  return (
    <section className="h-call in" id="call" aria-labelledby="call-title">
      <div className="h-callSay">
        <span id="apply" />
        <h2 id="call-title">Shall we call you?</h2>
        <p>Kavya answers you himself. You can also <a data-chat="" target="_blank" rel="noopener" href={withText(v.whatsapp, messageOf("/", v))}>write on WhatsApp</a> or call <a className="p-keep" href={v.phone.href}>{v.phone.text}</a> now.</p>
      </div>
      <CallForm v={v} />
    </section>
  );
}

function Come({ v }: V) {
  return (
    <section className="h-come" id="ask" aria-labelledby="come-title">
      <div className="in">
        <div>
          <h2 id="come-title">Come and look first</h2>
          <p>A short visit is free. Ask Kavya for a day.</p>
        </div>
        <div>
          {v.address ? <address>{v.address}</address> : null}
          <p className="h-comeGo">
            <a className="p-go" target="_blank" rel="noopener" href={withText(v.whatsapp, "Hi VIBHA, I want to visit you before I decide. My name is ")}>Ask for a visit</a>
            {v.address ? <a className="p-go" target="_blank" rel="noopener" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`VIBHA School of Psychology, ${v.address}`)}`}>Open the map</a> : null}
          </p>
        </div>
      </div>
      <Photo id="group" sizes="100vw" />
    </section>
  );
}

export function Home({ v, media }: V & { media: FrontMedia }) {
  return (
    <Frame v={v} path="/">
      <Door v={v} />
      <Short v={v} />
      <Students v={v} media={media} />
      <Ways />
      <Call v={v} />
      <Come v={v} />
    </Frame>
  );
}
