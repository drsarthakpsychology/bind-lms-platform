import { Ask } from "./frame";
import { FoldMark, Tick } from "./icons";
import { page } from "./menu";
import { Photo } from "./photo";
import { shows, type PhotoId } from "./photos";
import { questionGroups } from "./questions";
import type { FrontView } from "@/lib/front/facts";

/** The parts of a topic page. How they go together: ./README.md */

/** Addresses inside the app. These pages are plain HTML, so a plain link is right (a Link of Next.js would need its script). */
export const GO = { home: "/", refund: "/policies/refund", certificate: "/policies/certificate" } as const;

/**
 * The start of a topic page: the picture with the blue sign at its edge. The
 * sign says the menu word, the question (or `title`) and the short answer, once.
 * `answer`: two lines on a phone. `lead` and `children` stand under it on white.
 * Without a picture sign and text close up and stand side by side on a laptop.
 */
export function Head({ path, word, photo, title, answer, lead, caption, children }: {
  path: string;
  /** The small word above the title, when the page is not in the menu. */
  word?: string;
  photo?: PhotoId | null;
  title?: string;
  answer?: React.ReactNode;
  lead?: React.ReactNode;
  caption?: string;
  children?: React.ReactNode;
}) {
  const at = page(path);
  const pic = photo && shows(photo) ? photo : null;
  return (
    <header className={`p-head${pic ? " p-pic" : ""}`}>
      {pic ? <Photo id={pic} first sizes="(min-width:1000px) 58vw, 100vw" /> : null}
      <div className="p-sign">
        <p>{at?.word ?? word}</p>
        <h1>{title ?? at?.ask}</h1>
        {answer ? <p className="p-answer">{answer}</p> : null}
      </div>
      {lead || children || (pic && caption) ? (
        <div className="p-intro">
          {pic && caption ? <p className="p-caption">{caption}</p> : null}
          {lead ? <p className="p-lead">{lead}</p> : null}
          {children}
        </div>
      ) : null}
    </header>
  );
}

/** One section. `note`: the margin box for limits and warnings, one on a page. */
export function Part({ id, title, note, wide, children }: { id?: string; title: string; note?: React.ReactNode; /** On a laptop as wide as text and margin together. Not with a note. */ wide?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} className={`p-part${note ? " p-noted" : ""}${wide ? " p-wideBody" : ""}`}>
      <h2>{title}</h2>
      <div className="p-body">{children}</div>
      {note ? <aside className="p-note" aria-label="Good to know first">{note}</aside> : null}
    </section>
  );
}
export const Note = ({ title, children }: { title: string; children: React.ReactNode }) => <div><b>{title}</b><p>{children}</p></div>;

/** The page's facts: name at the left, fact at the right. */
export function Facts({ items }: { items: readonly { k: string; v: React.ReactNode }[] }) {
  return <dl className="p-facts">{items.map((x) => <div key={x.k}><dt>{x.k}</dt><dd>{x.v}</dd></div>)}</dl>;
}

export function Ticks({ items }: { items: readonly React.ReactNode[] }) {
  return <ul className="p-ticks">{items.map((x, i) => <li key={i}><Tick /><span>{x}</span></li>)}</ul>;
}

/** Only for things that happen one after the other. */
export function Steps({ from = 1, items }: { /** The number of the first step, when a list goes on in a second one. */ from?: number; items: readonly { title: string; text?: React.ReactNode }[] }) {
  return (
    <ol className="p-steps" start={from} style={from > 1 ? { counterReset: `n ${from - 1}` } : undefined}>
      {items.map((x) => <li key={x.title}><h3>{x.title}</h3>{x.text ? <p>{x.text}</p> : null}</li>)}
    </ol>
  );
}

export function Fold({ id, title, hint, children }: { id?: string; title: React.ReactNode; hint?: string; children: React.ReactNode }) {
  return (
    <details id={id} className="p-fold">
      <summary><span>{title}{hint ? <small>{hint}</small> : null}</span><FoldMark /></summary>
      <div className="p-foldIn">{children}</div>
    </details>
  );
}

/** Questions of ./questions.ts by their id, folded, and the way to all of them. */
export function More({ v, ids, title = "More about this" }: { v: FrontView; ids: readonly string[]; title?: string }) {
  const all = questionGroups(v).flatMap((g) => g.items);
  return (
    <Part title={title}>
      <div className="p-qs">{ids.map((id) => <Ask key={id} x={all.find((x) => x.id === id)!} />)}</div>
      <a className="p-go" href="/questions">All questions</a>
    </Part>
  );
}

/** The content file joins short points with a middle dot; here they become a list again. */
export const points = (text: string) => text.split(/\s*\u00b7\s*/).map((x) => x.trim()).filter(Boolean);
export const capital = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
