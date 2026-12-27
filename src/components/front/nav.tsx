import { withText } from "../../../public/front/fee.js";
import type { FrontView } from "@/lib/front/facts";
import { Chat, Cross, Lens, Lines } from "./icons";
import { questionGroups, type Group, type Question } from "./questions";
import { artSize } from "./step-art";
import { LINKS } from "./words";
import { BACK, nextOf, topic, topicHref, TOPICS, type Topic } from "./topics";

/**
 * How one finds the way: the menu, the row of topics on the homepage, the
 * search, "Next" under a page, and the places of the picture.
 * Everything is a plain link first; public/front/nav.js makes the menu open.
 */
type V = { v: FrontView };

function TopicArt({ t, className }: { t: Topic; className?: string }) {
  const [w, h] = artSize(t.art);
  // eslint-disable-next-line @next/next/no-img-element -- a drawing made by our own code, on a plain HTML page
  return <img src={`/api/front/art/${t.art}.svg`} width={w} height={h} alt="" loading="lazy" decoding="async" className={className} />;
}

/** Opens the menu; without a script it goes to the list of pages at the bottom. */
export const MenuButton = ({ className = "" }: { className?: string }) => (
  <a className={`n-menu ${className}`} href="#pages" data-menu="" role="button" aria-haspopup="dialog"><Lines />Menu</a>
);

const TOP = [["clinic", "The clinic"], ["syllabus", "Syllabus"], ["online", "Online"], ["fees", "Get my fee"], ["certificate", "Certificate"], ["doctors", "Doctors"], ["questions", "Questions"]] as const;
/** The links of the top bar: all of them on a laptop, two on a tablet, the menu alone on a phone. */
export function TopLinks({ path }: { path: string }) {
  return (
    <>
      {TOP.map(([id, label]) => {
        const t = topic(id);
        const href = path === "/" && id === "fees" ? "#fees" : topicHref(t);
        return <a key={id} className={id === "fees" || id === "questions" ? "v-wide" : "n-wide"} href={href} aria-current={t.href === path ? "page" : undefined}>{label}</a>;
      })}
    </>
  );
}

/** The search field with a place for what it finds. public/front/find.js does the finding, on the phone itself. */
export function Find({ v, id, label = "Search a question" }: V & { id: string; label?: string }) {
  return (
    <div className="n-find" data-find="" data-wa={withText(v.whatsapp, "Hi VIBHA, my question is: ")}>
      <label className="sr" htmlFor={id}>{label}</label>
      <span className="n-field"><Lens /><input id={id} type="search" placeholder={label} autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search" maxLength={120} /></span>
      <div data-found="" hidden />
      <p className="sr" role="status" data-count="" />
    </div>
  );
}

/** The whole menu: search first, then every topic as a row with a picture. */
export function Menu({ v, path, sells = true }: V & { path: string; sells?: boolean }) {
  return (
    <dialog className="n-full" id="menu" aria-labelledby="menu-title">
      <div className="n-top">
        <h2 id="menu-title">What do you want to know?</h2>
        <button type="button" className="v-x" data-shut="" aria-label="Close the menu"><Cross /></button>
      </div>
      <Find v={v} id="menu-find" />
      <ul className="n-rows" data-rest="">
        {TOPICS.map((t) => (
          <li key={t.id}>
            <a href={topicHref(t)} aria-current={t.href === path ? "page" : undefined}>
              <TopicArt t={t} />
              <span><strong>{t.label}</strong>{t.line}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="n-low">
        <a href={LINKS.home}>{BACK}</a>
        <a href="/login">Login</a>
        <a href={LINKS.policies}>Policies</a>
        {sells ? null : <a href="/free/help">Who to see</a>}
      </p>
    </dialog>
  );
}

/**
 * The topics in one row under the city. While the city is in sight a tap flies
 * there and opens the information; further down the row stays at the top, says
 * where one is and goes to that part of the page.
 */
export function Chips() {
  const order = ["clinic", "syllabus", "week", "online", "free", "fees", "doctors", "certificate", "parents", "questions", "contact"];
  return (
    <nav className="n-chips" aria-label="On this page" data-chips="">
      <MenuButton className="n-chipMenu" />
      {order.map((id) => {
        const t = topic(id);
        return <a key={id} href={`#${t.home}`} data-to={id}>{t.label}</a>;
      })}
    </nav>
  );
}

/** Under every page: the next topic, and the way back. */
export function NextUp({ path }: { path: string }) {
  const t = nextOf(path);
  if (!t) return null;
  return (
    <nav className="n-next" aria-label="Go on">
      <a className="n-nextGo" href={topicHref(t)}>
        <TopicArt t={t} />
        <span><small>Next</small><strong>{t.title}</strong>{t.line}</span>
      </a>
      <a className="n-back" href={LINKS.home}>{BACK}</a>
      <a className="n-back" href="/questions">All questions</a>
    </nav>
  );
}

/* ------------------------------------------------------------- the questions */

/** One question, folded. `data-say` holds other words for the search. */
export function Ask({ x }: { x: Question }) {
  return (
    <details className="n-q" id={`q-${x.id}`} data-say={x.say}>
      <summary>{x.q}</summary>
      <div><p>{x.a}</p>{x.go ? <a href={x.go.href}>{x.go.label}</a> : null}</div>
    </details>
  );
}
export const countOf = (groups: readonly Group[]) => groups.reduce((n, g) => n + g.items.length, 0);

/** The part "All questions" of the homepage: groups folded, all words in the page itself. */
export function AllQuestions({ v }: V) {
  const groups = questionGroups(v);
  return (
    <div data-ask="">
      <Find v={v} id="home-find" />
      <div className="n-groups" data-rest="">
        {groups.map((g) => (
          <details key={g.id} className="n-g" id={`ask-${g.id}`}>
            <summary><h3>{g.title}</h3><small>{g.items.length} questions</small></summary>
            <div>{g.items.map((x) => <Ask key={x.id} x={x} />)}</div>
          </details>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------- the places of the picture */

/**
 * What opens when somebody taps a place of the picture (V.openPlace(id) in
 * public/front/nav.js): a sheet from below on a phone, a panel beside the
 * picture on a laptop. The questions are taken from the part "All questions",
 * so they are sent only once.
 */
export function Places({ v }: V) {
  const groups = questionGroups(v);
  return (
    <>
      <dialog className="n-place" id="place" aria-labelledby="place-title">
        <button type="button" className="v-x" data-shut="" aria-label="Close"><Cross /></button>
        <div data-body="" />
      </dialog>
      {TOPICS.map((t) => {
        const ids = [...(t.groups ?? []).flatMap((id) => groups.find((g) => g.id === id)!.items.map((x) => x.id)), ...(t.only ?? [])];
        const facts = t.facts(v);
        return (
          <template key={t.id} data-place={t.id}>
            <h2 id="place-title" tabIndex={-1}>{t.title}</h2>
            {facts.length ? <ul className="n-facts">{facts.map((x) => <li key={x}>{x}</li>)}</ul> : null}
            <p className="n-acts">
              {t.id === "contact" ? <a className="btn btn-lime" data-join="" target="_blank" rel="noopener" href={withText(v.whatsapp, "Hi VIBHA, my question is: ")}><Chat />Write on WhatsApp</a> : null}
              {t.id === "contact" ? <a className="btn btn-blue" href={v.phone.href}>Call</a> : null}
              {t.id === "fees" ? <a className="btn btn-blue" href="#fees">Get my fee</a> : null}
              {t.href ? <a className={`btn ${t.id === "fees" ? "btn-line" : "btn-blue"}`} href={t.href}>Read all of it</a> : null}
              {t.home && t.id !== "fees" && t.id !== "contact" ? <a className="btn btn-line" href={`#${t.home}`}>See it on this page</a> : null}
            </p>
            {ids.length ? <h3>Questions about it</h3> : null}
            <div data-ids={ids.join(" ")} />
          </template>
        );
      })}
    </>
  );
}
